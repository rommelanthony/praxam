// Server side of the free UCAT diagnostic. No account and no database writes:
// the question list travels in a signed token, and grading happens here so the
// answer key never reaches an anonymous browser.
//
// Questions come from a weekly seed, so everyone sees the same diagnostic in a
// given week. That keeps results comparable and stops the diagnostic being
// reloaded to page through the bank for free.
import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { questions, type Question } from '@/db/schema';
import { excludeHiddenFlags } from '@/lib/questions/filters';
import { hydratePassages } from '@/lib/questions/passages';
import { gradeAnswer } from '@/lib/questions/grading';
import { isYesNo } from '@/lib/questions/yesno';
import { isActiveSubtest } from '@/lib/questions/active';
import type { ActiveSubtest } from '@/lib/exam/pace';
import { weekSeed } from './seed';
import { DIAG_ORDER, DIAG_PLAN, diagSeconds, summarise, type DiagGraded, type DiagResult } from './ucat';

/** Question as sent to the browser before grading: no key, no explanation. */
export type DiagQuestion = Omit<Question, 'correctAnswer' | 'explanation' | 'groupExplanation'> & {
  correctAnswer: null;
  explanation: null;
  groupExplanation: null;
  format: 'yesno' | 'single';
};

export type DiagSection = { subtest: ActiveSubtest; timeLimitS: number; questions: DiagQuestion[] };

const TOKEN_TTL_MS = 6 * 60 * 60 * 1000;

/**
 * Pick `count` questions for one topic. Prefers a single set big enough to
 * cover the count (one passage to read), trimmed to the count; otherwise adds
 * whole sets in seeded order until the count is reached.
 */
async function pickTopic(subtest: string, topic: string, count: number, seed: string, exclude: Set<string>): Promise<Question[]> {
  const where = sql`${questions.subtest} = ${subtest}
    AND ${questions.topic} = ${topic}
    AND ${questions.correctAnswer} IS NOT NULL
    AND ${excludeHiddenFlags(questions.flags)}`;
  const groups = (await db.execute(sql`
    SELECT coalesce(${questions.passageId}, ${questions.id}) AS grp, count(*)::int AS n
    FROM ${questions}
    WHERE ${where}
    GROUP BY 1
    ORDER BY md5(coalesce(${questions.passageId}, ${questions.id}) || ${seed})
    LIMIT 200
  `)) as unknown as Array<{ grp: string; n: number }>;

  const free = groups.filter((g) => !exclude.has(g.grp));
  const single = free.find((g) => Number(g.n) >= count);
  const chosen: string[] = [];
  if (single) chosen.push(single.grp);
  else {
    let total = 0;
    for (const g of free) {
      if (total >= count) break;
      chosen.push(g.grp);
      total += Number(g.n);
    }
  }
  if (!chosen.length) return [];
  chosen.forEach((g) => exclude.add(g));

  const list = sql.join(chosen.map((g) => sql`${g}`), sql`, `);
  const rows = await db.select().from(questions).where(sql`${where} AND coalesce(${questions.passageId}, ${questions.id}) IN (${list})`);
  const rank = new Map(chosen.map((g, i) => [g, i]));
  rows.sort((a, b) => {
    const d = rank.get(a.passageId ?? a.id)! - rank.get(b.passageId ?? b.id)!;
    return d !== 0 ? d : idNum(a.id) - idNum(b.id) || a.id.localeCompare(b.id);
  });
  return rows.slice(0, count);
}

const idNum = (id: string) => parseInt(id.match(/(\d+)$/)?.[1] ?? '0', 10);

export async function buildDiagnostic(now = new Date()): Promise<{ token: string; sections: DiagSection[] }> {
  const seed = weekSeed(now);
  const sections: DiagSection[] = [];
  for (const subtest of DIAG_ORDER) {
    const used = new Set<string>();
    let rows: Question[] = [];
    for (const t of DIAG_PLAN[subtest]) rows = rows.concat(await pickTopic(subtest, t.topic, t.count, `${seed}:${t.topic}`, used));
    rows = await hydratePassages(rows);
    sections.push({
      subtest,
      timeLimitS: diagSeconds(subtest, rows.length),
      questions: rows.map((q) => ({ ...q, format: isYesNo(q) ? 'yesno' : 'single', correctAnswer: null, explanation: null, groupExplanation: null })),
    });
  }
  const ids = sections.flatMap((s) => s.questions.map((q) => q.id));
  return { token: signToken(ids, now.getTime()), sections };
}

// ---------- Token ----------

function secret(): string {
  const s = process.env.DIAGNOSTIC_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s) throw new Error('No secret for diagnostic tokens.');
  return s;
}

const mac = (body: string) => createHmac('sha256', secret()).update(`ucat-diagnostic:${body}`).digest('base64url');

export function signToken(ids: string[], issuedAt: number): string {
  const body = Buffer.from(JSON.stringify({ ids, iat: issuedAt })).toString('base64url');
  return `${body}.${mac(body)}`;
}

export function verifyToken(token: unknown, now = Date.now()): string[] | null {
  if (typeof token !== 'string' || token.length > 8000) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const want = Buffer.from(mac(body));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const { ids, iat } = JSON.parse(Buffer.from(body, 'base64url').toString()) as { ids: unknown; iat: unknown };
    if (!Array.isArray(ids) || typeof iat !== 'number' || now - iat > TOKEN_TTL_MS) return null;
    return ids.filter((x): x is string => typeof x === 'string').slice(0, 60);
  } catch {
    return null;
  }
}

// ---------- Grading ----------

export type DiagAnswer = { questionId: string; pickedLetter: string | null; timeTakenMs: number };

/** Review rows (key and explanation) are only returned to signed-in students. */
export type DiagReviewItem = {
  question: Question;
  picked: string | null;
  marks: number;
  maxMarks: number;
};

export async function gradeDiagnostic(ids: string[], answers: DiagAnswer[], withReview: boolean): Promise<{ result: DiagResult; review: DiagReviewItem[] | null }> {
  const rows = ids.length ? await db.select().from(questions).where(inArray(questions.id, ids)) : [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  const picked = new Map(answers.filter((a) => a && typeof a.questionId === 'string').map((a) => [a.questionId, a]));

  const graded: DiagGraded[] = [];
  const review: DiagReviewItem[] = [];
  for (const id of ids) {
    const q = byId.get(id);
    if (!q || !isActiveSubtest(q.subtest)) continue;
    const a = picked.get(id);
    const letter = typeof a?.pickedLetter === 'string' && a.pickedLetter.length <= 12 ? a.pickedLetter : null;
    const g = gradeAnswer(q, letter);
    graded.push({
      questionId: id,
      subtest: q.subtest as ActiveSubtest,
      topic: q.topic,
      marks: g.marks,
      maxMarks: g.maxMarks,
      answered: !!letter && !letter.includes('-'),
      timeMs: Math.min(15 * 60_000, Math.max(0, Number(a?.timeTakenMs) || 0)),
    });
    if (withReview) review.push({ question: q, picked: letter, marks: g.marks, maxMarks: g.maxMarks });
  }
  if (withReview) {
    const hydrated = await hydratePassages(review.map((r) => r.question));
    hydrated.forEach((q, i) => { review[i].question = q; });
  }
  return { result: summarise(graded), review: withReview ? review : null };
}
