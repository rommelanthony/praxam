// Passage-set picker. The real UCAT serves questions in sets: a VR passage has
// 4 questions, and QR/SJ/DM use similar shared stems. Serving random single
// rows makes students read a new passage for every question, so every serve
// path picks whole sets (rows sharing passage_id; a row with no passage_id is
// a one-question set) and returns their rows in order.
//
// Reusable by Practice, Challenge, Timed mode and Mock exam:
//   pickQuestionSets({ subtest, limit, pool, userId, excludeAnswered, excludeIds })
import 'server-only';
import { sql, type SQL } from 'drizzle-orm';
import { db } from '@/db';
import { questions, answers, type Question } from '@/db/schema';
import { excludeHiddenFlags } from './filters';
import { hydratePassages } from './passages';

export type PickSetsInput = {
  subtest: string;
  // Target number of questions. Whole sets are added until this is reached,
  // so the result can run over by (set size - 1). Never cuts a set.
  limit: number;
  // 'free' = only is_free rows; 'all' = full live pool.
  pool: 'free' | 'all';
  // Exclude questions this user has already answered (any session).
  userId?: string;
  excludeAnswered?: boolean;
  // Extra question IDs to exclude (e.g. sets already used in this mock).
  excludeIds?: Iterable<string>;
  // Only rows with this topic ("Drill this" from Progress).
  topic?: string;
  // When excludeAnswered leaves nothing, fall back to the full pool
  // (so a Pro user who has seen everything starts again). Default true.
  recycleWhenExhausted?: boolean;
};

export async function pickQuestionSets(input: PickSetsInput): Promise<Question[]> {
  const first = await pickOnce(input, true);
  if (first.length > 0 || !input.excludeAnswered || input.recycleWhenExhausted === false) {
    return first;
  }
  return pickOnce(input, false);
}

async function pickOnce(input: PickSetsInput, applyAnswered: boolean): Promise<Question[]> {
  const where = buildWhere(input, applyAnswered);

  // 1. Random order of eligible sets, with their eligible-row counts.
  const groups = (await db.execute(sql`
    SELECT coalesce(${questions.passageId}, ${questions.id}) AS grp, count(*)::int AS n
    FROM ${questions}
    WHERE ${where}
    GROUP BY 1
    ORDER BY random()
    LIMIT ${Math.max(input.limit, 1)}
  `)) as unknown as Array<{ grp: string; n: number }>;

  const chosen: string[] = [];
  let total = 0;
  for (const g of groups) {
    if (total >= input.limit) break;
    chosen.push(g.grp);
    total += Number(g.n);
  }
  if (chosen.length === 0) return [];

  // 2. Fetch the rows of the chosen sets.
  const grpList = sql.join(chosen.map((g) => sql`${g}`), sql`, `);
  const rows = await db
    .select()
    .from(questions)
    .where(sql`${where} AND coalesce(${questions.passageId}, ${questions.id}) IN (${grpList})`);

  // 3. Keep the random set order; within a set, order by the numeric id
  //    suffix (q01..q04, 0101..), which matches source order.
  const rank = new Map(chosen.map((g, i) => [g, i]));
  rows.sort((a, b) => {
    const ga = rank.get(a.passageId ?? a.id)!;
    const gb = rank.get(b.passageId ?? b.id)!;
    if (ga !== gb) return ga - gb;
    const d = idNum(a.id) - idNum(b.id);
    return d !== 0 ? d : a.id.localeCompare(b.id);
  });

  return hydratePassages(rows);
}

function idNum(id: string): number {
  const m = id.match(/(\d+)$/);
  return m ? parseInt(m[1], 10) : 0;
}

function buildWhere(input: PickSetsInput, applyAnswered: boolean): SQL {
  const parts: SQL[] = [
    sql`${questions.subtest} = ${input.subtest}`,
    sql`${questions.correctAnswer} IS NOT NULL`,
    excludeHiddenFlags(questions.flags),
  ];
  if (input.pool === 'free') parts.push(sql`${questions.isFree} = true`);
  if (input.topic) parts.push(sql`${questions.topic} = ${input.topic}`);
  if (applyAnswered && input.excludeAnswered && input.userId) {
    parts.push(sql`NOT EXISTS (
      SELECT 1 FROM ${answers}
      WHERE ${answers.userId} = ${input.userId} AND ${answers.questionId} = ${questions.id}
    )`);
  }
  const ids = input.excludeIds ? Array.from(input.excludeIds) : [];
  if (ids.length > 0) {
    parts.push(sql`${questions.id} NOT IN (${sql.join(ids.map((id) => sql`${id}`), sql`, `)})`);
  }
  return sql.join(parts, sql` AND `);
}
