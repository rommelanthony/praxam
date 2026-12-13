// Placeholder for the Experiences planner (activities, volunteering, shadowing,
// STAR journal for interviews), which is being built separately. Replace this
// component's body, or point EXPERIENCES_HREF at the live page, when it ships.
import Link from 'next/link';

export const EXPERIENCES_HREF: string | null = null;

export default function ExperiencesSlot() {
  return (
    <div className="panel p-5 mt-6 print:hidden">
      <h3 className="font-semibold text-navy mb-1">Experiences and activities</h3>
      <p className="text-[14px] text-ink-soft">
        Medical schools ask what you&apos;ve done, not just your scores. Keep a note of volunteering, work, caring,
        leadership and time around healthcare, and what you learned. You&apos;ll use these in statements and interviews.
      </p>
      {EXPERIENCES_HREF ? (
        <Link href={EXPERIENCES_HREF} className="mt-3 inline-block text-[14px] underline decoration-line-strong underline-offset-4">Plan and log your experiences →</Link>
      ) : (
        <p className="text-[13px] text-ink-muted mt-2">An experiences planner and interview journal is coming soon.</p>
      )}
    </div>
  );
}
