// Casper-style practice home: format, full/half tests, typing drill, single scenarios, history.
import Link from 'next/link';
import { casperFreeSetsLeft, currentUser, getRecentCasperAttempts } from '@/lib/casper/server';
import { getPlan } from '@/lib/mmi/train/server';
import { COMPETENCIES, COMPETENCY_KEYS, MOCKS, getScenarios } from '@/lib/casper/content';
import ScenarioBrowser from './ScenarioBrowser';
import InterviewTabs from '../interview/InterviewTabs';

export const metadata = { title: 'Casper-style practice — PracXAM' };
export const dynamic = 'force-dynamic';

export default async function CasperHome({ searchParams }: { searchParams: Promise<{ locked?: string }> }) {
  const { locked } = await searchParams;
  const { user } = await currentUser();
  if (!user) return null;
  const pool = getScenarios();
  const attempts = await getRecentCasperAttempts(user.id, 8);
  const pro = (await getPlan(user.id)) === 'pro';
  const setsLeft = pro ? null : await casperFreeSetsLeft(user.id);
  const list = pool.map((s) => ({ id: s.id, title: s.title, format: s.format, kind: s.kind, competencies: s.competencies.map((k) => COMPETENCIES[k].label) }));

  return (
    <div className="container-px py-12">
      <InterviewTabs active="casper" />
      <div className="mb-8">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Situational judgement</p>
        <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-2">Casper-style practice</h1>
        <p className="text-ink-soft text-lg max-w-[66ch]">
          Practise the open-response situational judgement test in its real format: short video-response scenarios answered on camera, then typed-response scenarios with 3.5 minutes for two answers. Every scenario gets feedback on the competencies it tests.
        </p>
      </div>

      {!pro && (
        <div className="rounded-lg border border-navy bg-surface p-5 mb-6 text-[15px] text-ink-soft flex flex-wrap items-center justify-between gap-3">
          <span>
            {locked ? <strong className="text-navy">That&apos;s part of the Interview Pass. </strong> : <strong className="text-navy">Free plan: </strong>}
            one full or half test with feedback ({setsLeft ? 'not used yet' : 'used'}). The Interview Pass unlocks unlimited tests and single scenarios.
          </span>
          <Link href="/pricing" className="btn btn-navy">See the Interview Pass</Link>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {(['full', 'half'] as const).map((k, i) => (
          <div key={k} className={`rounded-lg p-6 border ${i === 0 ? 'border-navy bg-navy text-white' : 'border-line bg-surface'}`}>
            <div className={`text-[13px] font-semibold uppercase tracking-wider mb-1 ${i === 0 ? 'text-teal-soft' : 'text-ink-muted'}`}>{i === 0 ? 'Full test' : 'Quick test'}</div>
            <div className="text-[1.4rem] font-extrabold mb-1">{MOCKS[k].label}</div>
            <p className={`mb-5 ${i === 0 ? 'text-white/80' : 'text-ink-soft'}`}>{MOCKS[k].description}</p>
            <Link href={`/app/casper/session?mode=${k}`} className={`btn ${i === 0 ? 'btn-teal' : 'btn-navy'}`}>Start {k === 'full' ? 'full test' : 'half test'}</Link>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-line bg-surface p-5 mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-bold text-navy">Typing speed drill</div>
          <p className="text-ink-soft text-[15px] max-w-[60ch]">Two typed answers in 3.5 minutes needs roughly 40 words per minute. Test your speed and practise quick, clear answers.</p>
        </div>
        <Link href="/app/casper/typing" className="btn btn-navy">Open typing drill</Link>
      </div>

      <div className="rounded-lg border border-line bg-surface-cool p-5 mb-10 text-[15px] text-ink-soft">
        <strong className="text-navy">How the test works.</strong> 11 scenarios: 4 video-response (2 questions each, 1 minute per spoken answer, after a 10-second countdown) then 7 typed-response (2 questions shown together, 3.5 minutes for both). Each scenario has an optional 30-second reflection. Optional 10- and 5-minute breaks. About 65–85 minutes in total. Human raters judge your reasoning, not spelling or a single right answer. Auckland MBChB uses Casper and the MMI equally from 2028 entry, so applicants sit Casper in 2027. Always check current details with Acuity Insights and your schools.
        <div className="mt-3 flex flex-wrap gap-2">
          {COMPETENCY_KEYS.map((k) => (
            <span key={k} className="px-3 py-1 rounded-pill text-[13px] bg-surface border border-line" title={COMPETENCIES[k].description}>{COMPETENCIES[k].label}</span>
          ))}
        </div>
      </div>

      {attempts.length > 0 && (
        <section className="mb-10">
          <h2 className="text-[1.3rem] font-bold text-navy mb-3">Your recent attempts</h2>
          <ul className="divide-y divide-line border border-line rounded-lg bg-surface">
            {attempts.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <span className="text-ink-soft">
                  {new Date(a.startedAt).toLocaleString('en-NZ', { dateStyle: 'medium', timeStyle: 'short' })} · {a.kind === 'single' ? 'Single scenario' : MOCKS[a.kind].label} · {a.scenarioIds.length} scenario{a.scenarioIds.length === 1 ? '' : 's'}
                  {!a.completedAt && ' · not finished'}
                </span>
                <Link href={`/app/casper/results/${a.id}`} className="btn btn-ghost">View</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="text-[1.3rem] font-bold text-navy mb-1">Practise one scenario</h2>
        <p className="text-ink-soft mb-4">Original scenarios written for PracXAM, not real Casper content. {pool.length} available.</p>
        <ScenarioBrowser items={list} locked={!pro} />
      </section>

      <p className="mt-10 text-[13px] text-ink-muted">Casper is a trademark of Acuity Insights. PracXAM is not affiliated with or endorsed by Acuity Insights.</p>
    </div>
  );
}
