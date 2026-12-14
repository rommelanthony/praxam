import Link from 'next/link';
import RegionPrompt from '@/components/app/RegionPrompt';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import { db, schema } from '@/db';
import { sql, eq, and, gte } from 'drizzle-orm';
import { ACTIVE_SUBTESTS } from '@/lib/questions/active';
import { hasAccess } from '@/lib/billing/access';

export const metadata = { title: 'Home — PracXAM' };
export const dynamic = 'force-dynamic';

const SUBTESTS: Record<string, { code: string; name: string; slug: string }> = {
  verbal_reasoning: { code: 'VR', name: 'Verbal Reasoning', slug: 'verbal-reasoning' },
  decision_making: { code: 'DM', name: 'Decision Making', slug: 'decision-making' },
  quantitative_reasoning: { code: 'QR', name: 'Quantitative Reasoning', slug: 'quantitative-reasoning' },
  situational_judgement: { code: 'SJ', name: 'Situational Judgement', slug: 'situational-judgement' },
};

// Fewer answers than this in the window and accuracy is too noisy to call a weak spot.
const MIN_FOR_WEAKEST = 10;

function daysUntil(date: string | null): number | null {
  if (!date) return null;
  const ms = new Date(date + 'T00:00:00').getTime() - Date.now();
  const d = Math.ceil(ms / 86_400_000);
  return d >= 0 ? d : null;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const profile = await getOrCreateProfile(user.id, user.email!);
  const isWelcome = params.welcome === '1';

  const [all] = await db
    .select({
      total: sql<number>`count(*)::int`,
      correct: sql<number>`count(*) filter (where ${schema.answers.isCorrect})::int`,
    })
    .from(schema.answers)
    .where(eq(schema.answers.userId, user.id));
  const accuracy = all?.total ? Math.round((all.correct / all.total) * 100) : null;

  // Per-subtest accuracy over the last 30 days.
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const bySubtest = await db
    .select({
      subtest: schema.questions.subtest,
      total: sql<number>`count(*)::int`,
      correct: sql<number>`count(*) filter (where ${schema.answers.isCorrect})::int`,
    })
    .from(schema.answers)
    .innerJoin(schema.questions, eq(schema.answers.questionId, schema.questions.id))
    .where(and(eq(schema.answers.userId, user.id), gte(schema.answers.createdAt, since)))
    .groupBy(schema.questions.subtest);
  const stats = ACTIVE_SUBTESTS.map((key) => {
    const r = bySubtest.find((b) => b.subtest === key);
    const total = r?.total ?? 0;
    return { key, ...SUBTESTS[key], total, pct: total ? Math.round(((r?.correct ?? 0) / total) * 100) : null };
  });
  const rated = stats.filter((s) => s.total >= MIN_FOR_WEAKEST && s.pct !== null);
  const weakest = rated.length ? rated.reduce((a, b) => ((a.pct ?? 0) <= (b.pct ?? 0) ? a : b)) : null;
  const untried = stats.find((s) => s.total === 0);

  const next = weakest
    ? {
        title: `${weakest.name}: your weakest subtest this month`,
        body: `${weakest.pct}% over your last ${weakest.total} answers. A timed set here is the best use of the next 15 minutes.`,
        href: `/app/practice/${weakest.slug}`,
        cta: `Practise ${weakest.code}`,
      }
    : untried
      ? {
          title: `Try ${untried.name}`,
          body: 'You haven’t answered any questions here in the last 30 days. One set gives you a baseline.',
          href: `/app/practice/${untried.slug}`,
          cta: `Start ${untried.code}`,
        }
      : {
          title: 'Sit a full mock',
          body: 'You’ve practised every subtest. A full timed mock shows how it holds up under real pressure.',
          href: '/app/mock',
          cta: 'Go to mocks',
        };

  const name = profile.username || null;
  const testIn = daysUntil(profile.ucatTestDate ?? null);
  const goal = profile.weeklyGoal || 50;
  const weekPct = Math.min(100, Math.round(((profile.weeklyQuestions ?? 0) / goal) * 100));

  return (
    <div className="container-px py-10 md:py-12">
      {isWelcome && (
        <div className="panel p-4 mb-8 border-teal bg-teal-soft text-teal-deep">
          <strong>Welcome to PracXAM.</strong> Start with one set below. It gives you a baseline to improve on.
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <p className="eyebrow mb-2">
            {profile.ucatRegion ? `UCAT ${profile.ucatRegion === 'UK' ? 'UK' : 'ANZ'}` : 'Region not set'}
            {profile.plan === 'pro' ? ' · Pro' : hasAccess(profile, 'any') ? ' · Pass holder' : ''}
          </p>
          <h1 className="text-[clamp(2rem,4vw,2.8rem)] leading-tight text-navy">
            {name ? `Welcome back, ${name}.` : 'Welcome back.'}
          </h1>
        </div>
        <div className="text-[14.5px] text-ink-soft">
          {testIn !== null ? (
            <span><span className="num text-navy font-semibold">{testIn}</span> days to your UCAT</span>
          ) : (
            <Link href="/app/account" className="underline underline-offset-4 hover:text-navy">Add your test date for a countdown</Link>
          )}
        </div>
      </header>

      {!profile.ucatRegion && <RegionPrompt />}

      {/* Next best step */}
      <section className="panel p-6 md:p-7 mb-6 border-navy flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
        <div className="flex-1">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider bg-mark text-navy px-1.5 py-0.5 rounded-sm">Next up</span>
          <h2 className="text-[1.5rem] leading-tight text-navy mt-3 mb-1.5">{next.title}</h2>
          <p className="text-ink-soft text-[15px]">{next.body}</p>
        </div>
        <Link href={next.href} className="btn btn-navy btn-large self-start md:self-center">{next.cta}</Link>
      </section>

      {/* Stat strip */}
      <section className="panel grid grid-cols-2 md:grid-cols-4 mb-6 overflow-hidden">
        <div className="p-5 border-b md:border-b-0 border-r border-line">
          <div className="text-[13px] text-ink-muted mb-1">Streak</div>
          <div className="num text-[1.8rem] font-semibold text-navy leading-none">{profile.streakDays}<span className="text-[14px] text-ink-muted font-normal"> {profile.streakDays === 1 ? 'day' : 'days'}</span></div>
          <div className="text-[12.5px] text-ink-muted mt-2">Best: {profile.longestStreak ?? profile.streakDays}</div>
        </div>
        <div className="p-5 border-b md:border-b-0 md:border-r border-line">
          <div className="text-[13px] text-ink-muted mb-1">This week</div>
          <div className="num text-[1.8rem] font-semibold text-navy leading-none">{profile.weeklyQuestions ?? 0}<span className="text-[14px] text-ink-muted font-normal"> / {goal}</span></div>
          <div className="h-1.5 rounded-sm bg-surface-cool mt-3 overflow-hidden"><div className="h-full bg-teal" style={{ width: `${weekPct}%` }} /></div>
        </div>
        <div className="p-5 border-r border-line">
          <div className="text-[13px] text-ink-muted mb-1">Accuracy</div>
          <div className="num text-[1.8rem] font-semibold text-navy leading-none">{accuracy === null ? '—' : `${accuracy}%`}</div>
          <div className="text-[12.5px] text-ink-muted mt-2">All time</div>
        </div>
        <div className="p-5">
          <div className="text-[13px] text-ink-muted mb-1">Answered</div>
          <div className="num text-[1.8rem] font-semibold text-navy leading-none">{profile.questionsAnsweredTotal.toLocaleString('en-GB')}</div>
          <div className="text-[12.5px] text-ink-muted mt-2">UCAT questions</div>
        </div>
      </section>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        {/* Subtests */}
        <section className="panel">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <h2 className="text-[1.3rem] text-navy">UCAT by subtest</h2>
            <span className="text-[12.5px] text-ink-muted">Last 30 days</span>
          </div>
          <ul>
            {stats.map((s) => (
              <li key={s.key} className="border-t border-line">
                <Link href={`/app/practice/${s.slug}`} className="grid grid-cols-[40px_1fr_auto] sm:grid-cols-[40px_1fr_140px_auto] items-center gap-4 px-6 py-4 hover:bg-paper transition-colors">
                  <span className="font-mono text-[13px] font-semibold text-ink-soft">{s.code}</span>
                  <span>
                    <span className="block text-[15px] font-medium text-navy">{s.name}</span>
                    <span className="block text-[12.5px] text-ink-muted num">{s.total ? `${s.total} answered` : 'Not started'}</span>
                  </span>
                  <span className="hidden sm:block h-1.5 rounded-sm bg-surface-cool overflow-hidden">
                    <span className={`block h-full ${weakest?.key === s.key ? 'bg-red' : 'bg-navy'}`} style={{ width: `${s.pct ?? 0}%` }} />
                  </span>
                  <span className="num text-[15px] text-navy w-12 text-right">{s.pct === null ? '—' : `${s.pct}%`}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 px-6 py-4 border-t border-line">
            <Link href="/app/mock" className="btn btn-outline">Full mock</Link>
            <Link href="/app/review" className="btn btn-outline">Retry my misses</Link>
            <Link href="/app/training" className="btn btn-ghost">Skills trainers</Link>
          </div>
        </section>

        {/* Interview prep + daily */}
        <section className="flex flex-col gap-6">
          <div className="panel p-6">
            <p className="font-mono text-[12px] font-semibold tracking-wider text-teal-deep mb-2">INTERVIEW PREP</p>
            <h2 className="text-[1.3rem] text-navy mb-1.5">MMI and Casper</h2>
            <p className="text-[14.5px] text-ink-soft mb-4">Timed MMI stations, training drills and Casper-style scenarios on the real timings.</p>
            <div className="flex flex-wrap gap-2">
              <Link href="/app/interview" className="btn btn-outline">MMI stations</Link>
              <Link href="/app/interview/train" className="btn btn-outline">MMI training</Link>
              <Link href="/app/casper" className="btn btn-outline">Casper</Link>
            </div>
          </div>
          <Link href="/app/qotd" className="panel p-6 hover:border-navy transition-colors block">
            <p className="font-mono text-[12px] font-semibold tracking-wider text-teal-deep mb-2">DAILY</p>
            <h2 className="text-[1.3rem] text-navy mb-1.5">Question of the day</h2>
            <p className="text-[14.5px] text-ink-soft">One question, two minutes. Keeps your streak going on busy days.</p>
          </Link>
        </section>
      </div>
    </div>
  );
}
