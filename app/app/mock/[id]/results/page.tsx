// Mock results: estimated scaled scores, marks and time per section, with a
// link to the full question-by-question review of each section.
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getMock } from '@/lib/mock/server';
import { getOrCreateProfile } from '@/lib/practice';
import { sjBandFromScaled, SJ_BAND_LABEL } from '@/lib/mock/plan';
import { SUBTEST_NAMES } from '@/lib/questions/labels';
import { formatClock } from '@/lib/exam/pace';

export const metadata = { title: 'Mock results — PracXAM' };
export const dynamic = 'force-dynamic';

const SLUG: Record<string, string> = {
  verbal_reasoning: 'verbal-reasoning',
  decision_making: 'decision-making',
  quantitative_reasoning: 'quantitative-reasoning',
  situational_judgement: 'situational-judgement',
};

export default async function MockResults({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const mock = await getMock(user.id, id);
  if (!mock) notFound();
  if (mock.status !== 'completed' || !mock.results) redirect(`/app/mock/${id}`);

  const r = mock.results;
  const sj = r.sections.find((s) => s.subtest === 'situational_judgement');
  // UCAT (UK) reports SJ as Band 1–4; UCAT ANZ reports it on 300–900.
  const profile = await getOrCreateProfile(user.id, user.email!);
  const uk = profile.ucatRegion === 'UK';
  const band = uk && sj ? sjBandFromScaled(sj.scaled) : null;

  return (
    <div className="container-px py-10 max-w-3xl">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-1">Mock exam</p>
      <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] font-bold text-navy mb-6">Your results</h1>

      <div className="grid sm:grid-cols-2 gap-4 mb-3">
        <div className="bg-surface border border-line rounded-xl p-5">
          <p className="text-[13px] text-ink-muted mb-1">Cognitive total (VR + DM + QR)</p>
          <p className="text-4xl font-bold text-navy font-mono">{r.cognitiveTotal}</p>
          <p className="text-[12px] text-ink-muted mt-1">out of 900–2700</p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-5">
          <p className="text-[13px] text-ink-muted mb-1">Situational Judgement</p>
          {band ? (
            <>
              <p className="text-4xl font-bold text-navy font-mono">Band {band}</p>
              <p className="text-[12px] text-ink-muted mt-1">{SJ_BAND_LABEL[band]}. Band 1 is highest; reported separately.</p>
            </>
          ) : (
            <>
              <p className="text-4xl font-bold text-navy font-mono">{sj?.scaled ?? '—'}</p>
              <p className="text-[12px] text-ink-muted mt-1">out of 300–900, reported separately</p>
            </>
          )}
        </div>
      </div>
      <p className="text-[13px] text-ink-muted mb-8">
        These are estimates, not official UCAT scores. UCAT doesn&apos;t publish how raw marks convert to scaled scores, so
        PracXAM maps your marks onto 300–900 in a straight line
        {uk ? ', and estimates your SJ band from your share of SJ marks (80%+ Band 1, 65%+ Band 2, 50%+ Band 3)' : ''}. Use
        them to track progress between mocks.
        {profile.ucatRegion ? '' : ' Set your region on your account page to see SJ the way your UCAT reports it.'}
      </p>

      <div className="flex flex-col gap-3 mb-8">
        {r.sections.map((s) => (
          <div key={s.subtest} className="bg-surface border border-line rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold text-navy">{SUBTEST_NAMES[s.subtest] ?? s.subtest}</p>
              <p className="text-[13px] text-ink-soft font-mono">
                {s.marks} / {s.maxMarks} marks · {s.correct}/{s.total} fully correct
                {s.unanswered > 0 ? ` · ${s.unanswered} unanswered` : ''} · {formatClock(s.timeUsedS)} used
              </p>
            </div>
            <span className="font-mono text-xl font-bold text-navy">
              {uk && s.subtest === 'situational_judgement' ? `Band ${sjBandFromScaled(s.scaled)}` : s.scaled}
            </span>
            <Link
              href={`/app/practice/${SLUG[s.subtest]}/results?session=${s.sessionId}`}
              className="text-[14px] font-semibold text-teal-deep hover:underline whitespace-nowrap"
            >
              Review answers →
            </Link>
          </div>
        ))}
      </div>

      <Link href="/app/mock" className="btn btn-ghost">Back to mocks</Link>
    </div>
  );
}
