// MMI Train hub: short drills that build the sub-skills behind a strong station answer.
import Link from 'next/link';
import { currentUser, getSeenStationIds } from '@/lib/mmi/server';
import { EDITIONS, getBank, includeStaging, isEdition, type AttributeKey, type Edition } from '@/lib/mmi/content';
import { attributeStats, drillStatsFrom, nextBest } from '@/lib/mmi/train/progress';
import NextBestCard from './NextBestCard';
import { DRILLS, FREE_ROUNDS_PER_DAY, ITEMS_PER_ROUND } from '@/lib/mmi/train/types';
import { aiCallsToday, aiDailyCap, countStories, drillStats, freeRoundsToday, getPlan, progressRows } from '@/lib/mmi/train/server';
import { STORY_TARGET } from '@/lib/mmi/train/stories';
import InterviewTabs from '../InterviewTabs';
import ProLink from './ProLink';

export const metadata = { title: 'MMI Train — PracXAM' };
export const dynamic = 'force-dynamic';

export default async function TrainHub({ searchParams }: { searchParams: Promise<{ edition?: string }> }) {
  const params = await searchParams;
  const edition: Edition = isEdition(params.edition) ? params.edition : 'nz';
  const { user } = await currentUser();
  if (!user) return null;

  const [plan, stats, used, aiUsed, nStories] = await Promise.all([getPlan(user.id), drillStats(user.id), freeRoundsToday(user.id), aiCallsToday(user.id), countStories(user.id)]);
  const aiLeft = Math.max(0, aiDailyCap() - aiUsed);
  const [rows, seen] = await Promise.all([progressRows(user.id), getSeenStationIds(user.id)]);
  const bank = getBank(edition, { staging: includeStaging() });
  const nb = nextBest({
    attrs: attributeStats(rows.responses),
    drills: drillStatsFrom(rows.drills),
    stories: rows.stories,
    bank,
    seen,
    pro: plan === 'pro',
    label: (k: AttributeKey) => bank.attributes[k].label,
  });
  const nbStation = nb.stationId ? bank.stations.find((st) => st.id === nb.stationId)?.title ?? null : null;
  const left = Math.max(0, FREE_ROUNDS_PER_DAY - used);

  return (
    <div className="container-px py-12">
      <InterviewTabs active="train" edition={edition} />
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Interview training</p>
          <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-2">Train the skills, then sit the station</h1>
          <p className="text-ink-soft text-lg max-w-[62ch]">
            A mock shows you where you are. These drills take 2–6 minutes each and work on one skill at a time: recognising the question, planning, knowing what assessors reward, wording, starting strong and handling follow-ups. Most rounds are {ITEMS_PER_ROUND} items with feedback after every answer.
          </p>
        </div>
        <div className="inline-flex rounded-pill border border-line bg-surface p-1" role="tablist" aria-label="Edition">
          {(Object.keys(EDITIONS) as Edition[]).map((e) => (
            <Link
              key={e}
              href={`/app/interview/train?edition=${e}`}
              role="tab"
              aria-selected={e === edition}
              className={`px-4 py-2 rounded-pill text-[14px] font-semibold ${e === edition ? 'bg-navy text-white' : 'text-ink-soft hover:text-navy'}`}
            >
              {EDITIONS[e].short}
            </Link>
          ))}
        </div>
      </div>

      <NextBestCard nb={nb} edition={edition} pro={plan === 'pro'} stationTitle={nbStation} progressLink />

      {plan === 'free' && (
        <div className="rounded-lg border border-line bg-surface-cool p-4 mb-6 text-[15px] text-ink-soft" aria-live="polite">
          <strong className="text-navy">Free plan:</strong> {left} of {FREE_ROUNDS_PER_DAY} free rounds left today. Drills marked Pass are part of the Interview Pass.
        </div>
      )}

      {plan === 'pro' && (
        <p className="mb-4 text-[14px] text-ink-muted" aria-live="polite">AI checks left today: {aiLeft}. Used by the follow-up ladder, personal questions, story Tighten, and the AI check in Unpack and Opening sprint.</p>
      )}

      <div className="rounded-lg border border-navy bg-navy p-6 mb-6 text-white flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-[60ch]">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[13px] font-semibold uppercase tracking-wider text-teal-soft">Guided station</span>
            <span className="rounded-pill bg-violet-soft px-2 py-0.5 text-[12px] font-semibold text-violet">Pass</span>
          </div>
          <h2 className="text-[1.35rem] font-extrabold mb-1">Plan it, answer it, then beat your last score</h2>
          <p className="text-white/80">Plan a station step by step with its framework and no clock. Then sit it for real, and compare your feedback with your last attempt.</p>
        </div>
        {plan === 'pro' ? (
          <Link href={`/app/interview/train/station/random?edition=${edition}`} className="btn btn-teal">Start a guided station</Link>
        ) : (
          <ProLink title="Guided stations are part of the Interview Pass" label="Unlock with the Interview Pass" />
        )}
      </div>

      <div className="rounded-lg border border-line bg-surface p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-[60ch]">
          <span className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep">Story bank</span>
          <h2 className="text-[1.3rem] font-extrabold text-navy mb-1">Get your own experiences ready</h2>
          <p className="text-ink-soft">Write {STORY_TARGET} or so experiences as situation, action, result and reflection, and see which attributes still need one. Private to you.</p>
          <p className="mt-1 text-[13.5px] text-ink-muted">{nStories} stor{nStories === 1 ? 'y' : 'ies'} so far</p>
        </div>
        <Link href={`/app/interview/train/stories?edition=${edition}`} className="btn btn-teal">{nStories ? 'Open story bank' : 'Start your story bank'}</Link>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-10">
        {DRILLS.map((d) => {
          const s = stats[d.key];
          const locked = plan === 'free' && (!d.free || left === 0);
          const pct = s && s.total ? Math.round((s.correct / s.total) * 100) : null;
          return (
            <div key={d.key} className="rounded-lg border border-line bg-surface p-6 flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[13px] font-semibold uppercase tracking-wider text-ink-muted">{d.skill}</span>
                {!d.free && <span className="rounded-pill bg-violet-soft px-2 py-0.5 text-[12px] font-semibold text-violet">Pass</span>}
              </div>
              <h2 className="text-[1.3rem] font-extrabold text-navy mb-1">{d.title}</h2>
              <p className="text-ink-soft mb-4 flex-1">{d.blurb}</p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[13.5px] text-ink-muted">
                  ~{d.minutes} min
                  {s ? ` · ${s.rounds} round${s.rounds === 1 ? '' : 's'}` : ''}
                  {pct !== null && d.key !== 'opening' && d.key !== 'unpack' && d.key !== 'ladder' && d.key !== 'personal' ? ` · ${pct}% correct overall` : ''}
                  {s?.last ? ` · last ${d.key === 'ladder' || d.key === 'personal' ? 'score ' : ''}${s.last.correct}/${s.last.total}` : ''}
                </span>
                {locked ? (
                  <ProLink title={!d.free ? `${d.title} is part of the Interview Pass` : 'You’ve used today’s free rounds'} label={!d.free ? 'Unlock with the Interview Pass' : 'More rounds with the Interview Pass'} />
                ) : (
                  <Link href={`/app/interview/train/${d.key}?edition=${edition}`} className="btn btn-teal">Start round</Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <section className="rounded-lg border border-line bg-surface p-6">
        <h2 className="text-[1.2rem] font-bold text-navy mb-2">How to use these</h2>
        <ul className="list-disc pl-5 space-y-1 text-ink-soft">
          <li>Do a round or two most days rather than a long session once a week. Little and often builds habits.</li>
          <li>After a drill, sit one real station in <Link className="text-teal-deep underline" href={`/app/interview?edition=${edition}`}>Mock &amp; stations</Link> and try to use what you practised.</li>
          <li>Get one wrong? Read the explanation, then say the better version out loud once. That’s the rep that counts.</li>
        </ul>
        <p className="mt-3 text-[13.5px] text-ink-muted">Practice content written for PracXAM. It doesn’t predict an interview score.</p>
      </section>
    </div>
  );
}
