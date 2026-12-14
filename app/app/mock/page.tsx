// Full UCAT mock exam: start / resume, and past results.
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import { countUsedMocks, getInProgressMock, listMocks } from '@/lib/mock/server';
import { FREE_MOCKS, MOCK_ORDER, sjBandFromScaled } from '@/lib/mock/plan';
import { OFFICIAL_FORMAT } from '@/lib/exam/pace';
import { SUBTEST_NAMES } from '@/lib/questions/labels';
import StartMockButton from '@/components/mock/StartMockButton';
import { planFor } from '@/lib/billing/access';

export const metadata = { title: 'Mock exam — PracXAM' };
export const dynamic = 'force-dynamic';

export default async function MockHome() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const profile = await getOrCreateProfile(user.id, user.email!);
  const plan = planFor(profile, 'ucat');
  // UCAT (UK) reports SJ as Band 1–4; UCAT ANZ as 300–900.
  const sjLabel = (scaled?: number) =>
    scaled == null ? '—' : profile.ucatRegion === 'UK' ? `Band ${sjBandFromScaled(scaled)}` : String(scaled);
  const [inProgress, mocks, used] = await Promise.all([
    getInProgressMock(user.id),
    listMocks(user.id),
    countUsedMocks(user.id),
  ]);
  const freeLeft = Math.max(0, FREE_MOCKS - used);
  const completed = mocks.filter((m) => m.status === 'completed');

  return (
    <div className="container-px py-12 max-w-3xl">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Mock exam</p>
      <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-3">Sit a full UCAT under real conditions.</h1>
      <p className="text-ink-soft text-lg mb-8">
        Four timed sections in the official order and timings. Each section has a short instruction screen. Once you start,
        the clock keeps running, as in the real test. Allow about 2 hours.
      </p>

      <div className="bg-surface border border-line rounded-lg overflow-hidden mb-8">
        <table className="w-full text-[14px]">
          <thead className="bg-navy/5 text-left text-ink-muted">
            <tr><th className="px-4 py-2 font-semibold">Section</th><th className="px-4 py-2 font-semibold">Questions</th><th className="px-4 py-2 font-semibold">Time</th></tr>
          </thead>
          <tbody>
            {MOCK_ORDER.map((s) => (
              <tr key={s} className="border-t border-line">
                <td className="px-4 py-2 text-navy font-medium">{SUBTEST_NAMES[s] ?? s}{OFFICIAL_FORMAT[s].calculator ? ' · calculator' : ''}</td>
                <td className="px-4 py-2 font-mono">{OFFICIAL_FORMAT[s].questions}</td>
                <td className="px-4 py-2 font-mono">{OFFICIAL_FORMAT[s].minutes} min</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {inProgress ? (
        <div className="mb-10">
          <p className="text-ink-soft mb-3">You have a mock in progress (section {inProgress.currentSection + 1} of 4).</p>
          <Link href={`/app/mock/${inProgress.id}`} className="btn btn-teal">Resume mock →</Link>
        </div>
      ) : plan === 'pro' || freeLeft > 0 ? (
        <div className="mb-10">
          <StartMockButton label="Start full mock →" />
          {plan === 'free' && <p className="mt-3 text-[13px] text-ink-muted">Free plan: {freeLeft} of {FREE_MOCKS} free mock left.</p>}
        </div>
      ) : (
        <div className="mb-10">
          <p className="text-ink-soft mb-3">You&apos;ve used your free mock. A UCAT Pass gives unlimited mocks with fresh questions each time.</p>
          <StartMockButton label="Upgrade for more mocks →" />
        </div>
      )}

      {completed.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-navy mb-3">Your mocks</h2>
          <ul className="flex flex-col gap-2">
            {completed.map((m) => (
              <li key={m.id}>
                <Link href={`/app/mock/${m.id}/results`} className="flex items-center justify-between bg-surface border border-line rounded-lg px-4 py-3 hover:border-teal-soft">
                  <span className="text-[14px] text-ink">{new Date(m.startedAt).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span className="font-mono text-[14px] text-navy">
                    {m.results ? `${m.results.cognitiveTotal} est. · SJ ${sjLabel(m.results.sections.find((x) => x.subtest === 'situational_judgement')?.scaled)}` : '—'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
