// "Retry my misses": spaced review of every question the student got wrong.
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getReviewQueue, summariseQueue } from '@/lib/review/server';
import { BOX_DAYS } from '@/lib/review/leitner';
import { SUBTEST_NAMES } from '@/lib/questions/labels';

export const metadata = { title: 'Review — PracXAM' };
export const dynamic = 'force-dynamic';

const SLUG: Record<string, string> = {
  verbal_reasoning: 'verbal-reasoning',
  decision_making: 'decision-making',
  quantitative_reasoning: 'quantitative-reasoning',
  situational_judgement: 'situational-judgement',
};

export default async function ReviewPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const queue = await getReviewQueue(user.id);
  const sum = summariseQueue(queue);

  return (
    <div className="container-px py-12 max-w-3xl">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Review</p>
      <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-3">Retry my misses</h1>
      <p className="text-ink-soft text-lg mb-8">
        Every question you get wrong comes back here. Get it right and it returns after {BOX_DAYS.slice(1).join(', ')} days,
        then leaves your list. Get it wrong again and it starts over.
      </p>

      {sum.total === 0 ? (
        <div className="bg-surface border border-line rounded-lg p-6 text-ink-soft">
          Nothing to review yet. Questions you miss in Practice, Timed sets and Mocks will appear here.{' '}
          <Link href="/app/practice" className="text-teal-deep underline">Start practising</Link>
        </div>
      ) : (
        <>
          <p className="text-navy font-semibold mb-4">
            {sum.due > 0 ? `${sum.due} due now` : 'Nothing due right now'} · {sum.total} in your list
            {sum.due === 0 && sum.nextDueAt && (
              <span className="font-normal text-ink-muted"> · next on {sum.nextDueAt.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' })}</span>
            )}
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {Object.entries(sum.bySubtest).map(([s, v]) => (
              <div key={s} className="bg-surface border border-line rounded-lg p-5">
                <h3 className="font-bold text-navy mb-1">{SUBTEST_NAMES[s] ?? s}</h3>
                <p className="text-[14px] text-ink-soft mb-4 font-mono">{v.due} due · {v.total} total</p>
                {v.due > 0 ? (
                  <Link href={`/app/practice/${SLUG[s]}?review=1`} className="text-[14px] font-semibold text-teal-deep hover:underline">
                    Retry {Math.min(v.due, 20)} →
                  </Link>
                ) : (
                  <span className="text-[14px] text-ink-muted">All caught up</span>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
