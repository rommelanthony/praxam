// Progress: accuracy and pace by subtest and topic, weekly trend, and a
// "Drill this" button for the weakest topic. Topic detail is Pro; free users
// see the subtest summary.
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import { getTopicStats, getWeeklyTrend } from '@/lib/review/server';
import { accuracy, bySubtest, paceRatio, topicLabel, weakestTopic, MIN_ATTEMPTS_FOR_WEAKEST, type Stat } from '@/lib/review/stats';
import { SUBTEST_NAMES } from '@/lib/questions/labels';
import { ACTIVE_SUBTESTS } from '@/lib/questions/active';
import { isTimedSubtest, paceSeconds } from '@/lib/exam/pace';
import { planFor } from '@/lib/billing/access';

export const metadata = { title: 'Progress — PracXAM' };
export const dynamic = 'force-dynamic';

const SLUG: Record<string, string> = {
  verbal_reasoning: 'verbal-reasoning',
  decision_making: 'decision-making',
  quantitative_reasoning: 'quantitative-reasoning',
  situational_judgement: 'situational-judgement',
};

function PaceCell({ s }: { s: Stat }) {
  const r = paceRatio(s.subtest, s.avgMs);
  if (r == null || s.avgMs == null) return <span className="text-ink-muted">—</span>;
  const cls = r > 1.25 ? 'text-red-600' : r > 1.05 ? 'text-amber' : 'text-green-700';
  return <span className={cls}>{Math.round(s.avgMs / 1000)} s{isTimedSubtest(s.subtest) ? ` / ${Math.round(paceSeconds(s.subtest))} s` : ''}</span>;
}

function AccCell({ s }: { s: Stat }) {
  const a = accuracy(s);
  if (a == null) return <span className="text-ink-muted">—</span>;
  const cls = a >= 70 ? 'text-green-700' : a >= 50 ? 'text-amber' : 'text-red-600';
  return <span className={cls}>{a}%</span>;
}

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range } = await searchParams;
  const days = range === 'all' ? null : 30;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const profile = await getOrCreateProfile(user.id, user.email!);
  const pro = planFor(profile, 'ucat') === 'pro';

  const [stats, trend] = await Promise.all([getTopicStats(user.id, days), getWeeklyTrend(user.id, 6)]);
  const subtests = bySubtest(stats);
  const weeks = [...new Set(trend.map((t) => t.week))].sort();

  return (
    <div className="container-px py-12 max-w-4xl">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Progress</p>
      <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-3">Where to focus next</h1>
      <div className="flex gap-2 mb-8 text-[13px]">
        <Link href="/app/progress" className={`px-3 py-1.5 rounded-full border ${days ? 'bg-navy text-white border-navy' : 'border-line text-ink-muted'}`}>Last 30 days</Link>
        <Link href="/app/progress?range=all" className={`px-3 py-1.5 rounded-full border ${!days ? 'bg-navy text-white border-navy' : 'border-line text-ink-muted'}`}>All time</Link>
      </div>

      {subtests.length === 0 ? (
        <div className="bg-surface border border-line rounded-lg p-6 text-ink-soft">
          No answers in this period yet. <Link href="/app/practice" className="text-teal-deep underline">Start practising</Link>
        </div>
      ) : (
        <>
          <section className="mb-10">
            <h2 className="text-lg font-bold text-navy mb-3">By subtest</h2>
            <div className="bg-surface border border-line rounded-lg overflow-x-auto">
              <table className="w-full text-[14px]">
                <thead className="bg-navy/5 text-left text-ink-muted">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Subtest</th>
                    <th className="px-4 py-2 font-semibold">Answered</th>
                    <th className="px-4 py-2 font-semibold">Accuracy</th>
                    <th className="px-4 py-2 font-semibold">Avg time / target</th>
                    {weeks.length > 1 && <th className="px-4 py-2 font-semibold">Weekly accuracy</th>}
                  </tr>
                </thead>
                <tbody>
                  {ACTIVE_SUBTESTS.map((st) => {
                    const s = subtests.find((x) => x.subtest === st);
                    return (
                      <tr key={st} className="border-t border-line">
                        <td className="px-4 py-2 text-navy font-medium">{SUBTEST_NAMES[st]}</td>
                        <td className="px-4 py-2 font-mono">{s?.attempts ?? 0}</td>
                        <td className="px-4 py-2 font-mono">{s ? <AccCell s={s} /> : '—'}</td>
                        <td className="px-4 py-2 font-mono">{s ? <PaceCell s={s} /> : '—'}</td>
                        {weeks.length > 1 && (
                          <td className="px-4 py-2 font-mono text-[12px] text-ink-soft whitespace-nowrap">
                            {weeks.map((w) => {
                              const t = trend.find((x) => x.subtest === st && x.week === w);
                              return <span key={w} className="inline-block w-10" title={`Week of ${w}`}>{t ? `${accuracy(t)}%` : '·'}</span>;
                            })}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[12px] text-ink-muted">Target time is the official UCAT pace for that subtest.</p>
          </section>

          {pro ? (
            <section>
              <h2 className="text-lg font-bold text-navy mb-3">By topic</h2>
              <div className="flex flex-col gap-6">
                {ACTIVE_SUBTESTS.map((st) => {
                  const rows = stats.filter((s) => s.subtest === st).sort((a, b) => b.attempts - a.attempts);
                  if (rows.length === 0) return null;
                  const weak = weakestTopic(stats, st);
                  return (
                    <div key={st}>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-navy">{SUBTEST_NAMES[st]}</h3>
                        {weak && (
                          <Link
                            href={`/app/practice/${SLUG[st]}?mode=timed&n=10&topic=${encodeURIComponent(weak.topic)}`}
                            className="text-[13px] font-semibold text-teal-deep hover:underline"
                          >
                            Drill {topicLabel(weak.topic).toLowerCase()} →
                          </Link>
                        )}
                      </div>
                      <div className="bg-surface border border-line rounded-lg overflow-x-auto">
                        <table className="w-full text-[13px]">
                          <tbody>
                            {rows.map((s) => (
                              <tr key={s.topic} className={`border-t border-line first:border-t-0 ${weak?.topic === s.topic ? 'bg-red-50/50' : ''}`}>
                                <td className="px-4 py-1.5 text-ink">{topicLabel(s.topic)}</td>
                                <td className="px-4 py-1.5 font-mono text-ink-muted">{s.attempts}</td>
                                <td className="px-4 py-1.5 font-mono"><AccCell s={s} /></td>
                                <td className="px-4 py-1.5 font-mono"><PaceCell s={s} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-[12px] text-ink-muted">
                &quot;Drill&quot; picks your lowest-accuracy topic with at least {MIN_ATTEMPTS_FOR_WEAKEST} answers and starts a 10-question timed set.
              </p>
            </section>
          ) : (
            <section className="bg-surface border border-line rounded-lg p-6">
              <h2 className="text-lg font-bold text-navy mb-1">Topic breakdown and weak-spot drills</h2>
              <p className="text-ink-soft mb-4">See accuracy and pace for every question type, and drill your weakest topic in one click. Included with the UCAT Pass.</p>
              <Link href="/pricing" className="btn btn-teal">See the UCAT Pass</Link>
            </section>
          )}
        </>
      )}
    </div>
  );
}
