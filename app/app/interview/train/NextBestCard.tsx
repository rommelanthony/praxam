// "Next best" suggestion card, shared by the Train hub and the progress page.
import Link from 'next/link';
import type { Edition } from '@/lib/mmi/content';
import type { NextBest } from '@/lib/mmi/train/progress';
import { DRILLS } from '@/lib/mmi/train/types';

export function nextBestHref(nb: NextBest, edition: Edition): { href: string; label: string } {
  if (nb.kind === 'stories') return { href: `/app/interview/train/stories?edition=${edition}`, label: 'Open story bank' };
  if (nb.kind === 'drill' && nb.drill) return { href: `/app/interview/train/${nb.drill}?edition=${edition}`, label: `Start ${DRILLS.find((d) => d.key === nb.drill)?.title ?? 'drill'}` };
  if (nb.kind === 'station' && nb.stationId) return { href: `/app/interview/session?edition=${edition}&station=${encodeURIComponent(nb.stationId)}`, label: 'Try the station' };
  return { href: `/app/interview/train/station/random?edition=${edition}`, label: 'Start a guided station' };
}

export default function NextBestCard({ nb, edition, pro, stationTitle, progressLink }: { nb: NextBest; edition: Edition; pro: boolean; stationTitle?: string | null; progressLink?: boolean }) {
  const main = nextBestHref(nb, edition);
  const guidedLocked = nb.kind === 'guided' && !pro;
  return (
    <div className="rounded-lg border-2 border-teal bg-teal-soft p-5 mb-6 flex flex-wrap items-center justify-between gap-4" aria-labelledby="next-best">
      <div className="max-w-[62ch]">
        <div id="next-best" className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-1">Next best step</div>
        <p className="text-ink">{nb.reason}</p>
        {nb.kind === 'drill' && nb.stationId && stationTitle && (
          <p className="mt-1 text-[14px] text-ink-soft">
            Then use it in a station: <Link className="text-teal-deep underline" href={`/app/interview/session?edition=${edition}&station=${encodeURIComponent(nb.stationId)}`}>{stationTitle}</Link>
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        {guidedLocked ? (
          <Link href={`/app/interview?edition=${edition}`} className="btn btn-teal">Try a full station</Link>
        ) : (
          <Link href={main.href} className="btn btn-teal">{main.label}</Link>
        )}
        {progressLink && <Link href={`/app/interview/train/progress?edition=${edition}`} className="btn btn-ghost">See your progress</Link>}
      </div>
    </div>
  );
}
