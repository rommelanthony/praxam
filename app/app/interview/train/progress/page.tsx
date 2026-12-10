// MMI progress: attribute averages (AI and self kept separate), drill accuracy,
// streak, and the next best step.
import Link from 'next/link';
import { currentUser, getSeenStationIds } from '@/lib/mmi/server';
import { getBank, includeStaging, isEdition, type AttributeKey, type Edition } from '@/lib/mmi/content';
import { attributeStats, drillStatsFrom, MIN_SCORES, nextBest, streak, timeZoneFor } from '@/lib/mmi/train/progress';
import { DRILLS } from '@/lib/mmi/train/types';
import { getPlan, progressRows } from '@/lib/mmi/train/server';
import NextBestCard from '../NextBestCard';

export const metadata = { title: 'Progress — MMI Train — PracXAM' };
export const dynamic = 'force-dynamic';

function Bar({ value, tone }: { value: number | null; tone: 'ai' | 'self' }) {
  return (
    <div className="h-2 flex-1 rounded-pill bg-surface-cool overflow-hidden" aria-hidden>
      {value !== null && <div className={`h-full ${tone === 'ai' ? 'bg-teal' : 'bg-navy'}`} style={{ width: `${(value / 5) * 100}%` }} />}
    </div>
  );
}

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ edition?: string }> }) {
  const sp = await searchParams;
  const edition: Edition = isEdition(sp.edition) ? sp.edition : 'nz';
  const { user } = await currentUser();
  if (!user) return null;

  const [plan, rows, seen] = await Promise.all([getPlan(user.id), progressRows(user.id), getSeenStationIds(user.id)]);
  const bank = getBank(edition, { staging: includeStaging() });
  const label = (k: AttributeKey) => bank.attributes[k].label;
  const attrs = attributeStats(rows.responses);
  const drills = drillStatsFrom(rows.drills);
  const days = streak([...rows.drills.map((d) => d.createdAt), ...rows.responses.map((r) => r.createdAt)], new Date(), timeZoneFor(edition));
  const nb = nextBest({ attrs, drills, stories: rows.stories, bank, seen, pro: plan === 'pro', label });
  const nbStation = nb.stationId ? bank.stations.find((s) => s.id === nb.stationId)?.title ?? null : null;
  const anyScores = attrs.some((a) => a.aiN || a.selfN);

  return (
    <div className="container-px py-10 max-w-[900px]">
      <Link href={`/app/interview/train?edition=${edition}`} className="text-[14px] text-teal-deep hover:underline">← Train</Link>
      <h1 className="mt-2 text-[1.8rem] font-bold text-navy mb-1">Your MMI progress</h1>
      <p className="text-ink-soft mb-6">
        {days > 0 ? `🔥 ${days}-day practice streak.` : 'No practice yet today.'} {rows.responses.length} station answer{rows.responses.length === 1 ? '' : 's'} and {rows.drills.length} drill round{rows.drills.length === 1 ? '' : 's'} so far.
      </p>

      <NextBestCard nb={nb} edition={edition} pro={plan === 'pro'} stationTitle={nbStation} />

      <section className="mb-8" aria-labelledby="attrs">
        <h2 id="attrs" className="text-[1.2rem] font-bold text-navy mb-1">Attributes</h2>
        <p className="text-[14px] text-ink-muted mb-3">
          Averages from your last 20 station answers, out of 5. <span className="text-teal-deep font-semibold">AI feedback</span> and <span className="text-navy font-semibold">your self-marks</span> are kept separate. We act on an average once it has at least {MIN_SCORES} scores.
        </p>
        {!anyScores ? (
          <p className="rounded-md bg-surface-cool p-4 text-ink-soft">
            No marked station answers yet. <Link className="text-teal-deep underline" href={`/app/interview?edition=${edition}`}>Sit a station</Link> and mark it to see your attributes here.
          </p>
        ) : (
          <ul className="grid gap-3">
            {attrs.map((a) => (
              <li key={a.key} className="rounded-md border border-line bg-surface p-3">
                <div className="mb-1 font-semibold text-navy">{label(a.key)}</div>
                <div className="flex items-center gap-3 text-[14px]">
                  <span className="w-20 shrink-0 text-teal-deep">AI</span>
                  <Bar value={a.ai} tone="ai" />
                  <span className="w-24 shrink-0 text-right text-ink-soft">{a.ai !== null ? `${a.ai} (${a.aiN})` : 'none yet'}</span>
                </div>
                <div className="flex items-center gap-3 text-[14px]">
                  <span className="w-20 shrink-0 text-navy">Self</span>
                  <Bar value={a.self} tone="self" />
                  <span className="w-24 shrink-0 text-right text-ink-soft">{a.self !== null ? `${a.self} (${a.selfN})` : 'none yet'}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-8" aria-labelledby="drills">
        <h2 id="drills" className="text-[1.2rem] font-bold text-navy mb-3">Drills</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-[14.5px]">
            <caption className="sr-only">Drill rounds and accuracy</caption>
            <thead>
              <tr className="text-left text-ink-muted">
                <th scope="col" className="py-2 pr-3 font-semibold">Drill</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Rounds</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Overall</th>
                <th scope="col" className="py-2 font-semibold">Last 5 rounds</th>
              </tr>
            </thead>
            <tbody>
              {drills.map((d) => {
                const info = DRILLS.find((x) => x.key === d.key)!;
                return (
                  <tr key={d.key} className="border-t border-line">
                    <th scope="row" className="py-2 pr-3 text-left font-semibold text-navy">
                      <Link className="hover:underline" href={`/app/interview/train/${d.key}?edition=${edition}`}>{info.title}</Link>
                    </th>
                    <td className="py-2 pr-3 text-ink-soft">{d.rounds}</td>
                    <td className="py-2 pr-3 text-ink-soft">{d.pct !== null ? `${d.pct}%` : '–'}</td>
                    <td className="py-2 text-ink-soft">{d.recentPct !== null ? `${d.recentPct}%` : '–'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[13px] text-ink-muted">Unpack and Opening are self-marked; the ladder and personal questions are AI-scored. None of this predicts an interview score.</p>
      </section>
    </div>
  );
}
