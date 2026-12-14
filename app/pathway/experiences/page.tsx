import { pageMeta } from '@/lib/site/seo';
import Link from 'next/link';
import ExperiencePlanner from '@/components/experiences/ExperiencePlanner';
import { Crumbs } from '@/components/guide/Bits';

export const metadata = pageMeta({
  title: 'Experience planner: volunteering and health experience for medicine | PracXAM',
  description:
    'Free experience planner for medicine applicants in Australia, New Zealand and the UK: log your activities, see how strong they are for empathy, teamwork, leadership and insight into medicine, find local volunteering ideas, and write them up as STAR stories for your interview.',
  path: '/pathway/experiences',
});

export default function ExperiencesPage() {
  return (
    <>
      <section className="pt-12 md:pt-16 pb-6">
        <div className="container-px">
          <Crumbs items={[{ href: '/pathway', label: 'Pathway Planner' }, { label: 'Experiences' }]} />
          <p className="section-eyebrow">Pathway Planner · Experiences · Free</p>
          <h1 className="hero-title max-w-3xl !mb-4">Build <span className="hl">experiences</span> you can talk about.</h1>
          <p className="hero-sub !max-w-2xl !mb-2">
            Log what you do, see which qualities it shows and where the gaps are, find local ideas to fill them, then write each one up as a STAR story for your interview.
          </p>
          <p className="text-[14.5px] text-ink-muted max-w-2xl">
            Planning your schools and dates? That’s in <Link href="/pathway" className="underline underline-offset-2">Find schools</Link> and <Link href="/pathway?view=plan" className="underline underline-offset-2">My plan</Link>.
          </p>
        </div>
      </section>
      <section className="pb-14">
        <div className="container-px">
          <ExperiencePlanner />
        </div>
      </section>
    </>
  );
}
