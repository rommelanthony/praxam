// Interview prep hub: one home for MMI (stations + training) and Casper-style practice.
// The MMI and Casper areas keep their own routes; this page links them together.
import Link from 'next/link';
import { sql, eq, and } from 'drizzle-orm';
import { createClient } from '@/lib/supabase/server';
import { db, schema } from '@/db';
import { getBank } from '@/lib/mmi/content';
import { getScenarios } from '@/lib/casper/content';
import { getOrCreateProfile } from '@/lib/practice';
import { DRILLS } from '@/lib/mmi/train/types';
import InterviewTabs from '../interview/InterviewTabs';

export const metadata = { title: 'Interview prep — PracXAM' };
export const dynamic = 'force-dynamic';

async function count(q: Promise<{ n: number }[]>) {
  const [r] = await q;
  return r?.n ?? 0;
}

export default async function InterviewPrepHub() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const n = sql<number>`count(*)::int`;
  const [mmiDone, drillsDone, casperDone] = await Promise.all([
    count(db.select({ n }).from(schema.mmiAttempts).where(and(eq(schema.mmiAttempts.userId, user.id), sql`${schema.mmiAttempts.completedAt} is not null`))),
    count(db.select({ n }).from(schema.mmiDrillAttempts).where(eq(schema.mmiDrillAttempts.userId, user.id))),
    count(db.select({ n }).from(schema.casperAttempts).where(and(eq(schema.casperAttempts.userId, user.id), sql`${schema.casperAttempts.completedAt} is not null`))),
  ]);

  const profile = await getOrCreateProfile(user.id, user.email!);
  const uk = profile.ucatRegion === 'UK';

  const stations = getBank('nz').stations.length + getBank('au').stations.length + getBank('uk').stations.length;
  const scenarios = getScenarios().length;

  const all = [
    {
      tag: 'MMI',
      title: 'Stations and mock circuits',
      body: 'Sit timed MMI stations the way they run on the day: read, take a moment to prepare, then answer with no second takes. UK, NZ and AU editions, plus a UK panel format.',
      stat: `${stations} stations`,
      mine: `${mmiDone} completed`,
      href: uk ? '/app/interview?edition=uk' : '/app/interview',
      cta: 'Open MMI stations',
    },
    {
      tag: 'MMI',
      title: 'Training drills',
      body: 'Short drills for the skills underneath a strong answer: spotting the station type, using your prep time, handling follow-ups and telling your own stories.',
      stat: `${DRILLS.length} drills`,
      mine: `${drillsDone} rounds`,
      href: uk ? '/app/interview/train?edition=uk' : '/app/interview/train',
      cta: 'Open MMI training',
    },
    {
      tag: 'Casper',
      title: 'Casper-style scenarios',
      body: 'Video and typed responses on the real timings, full or half-length sittings, example answers at four levels, and a typing-speed drill.',
      stat: `${scenarios} scenarios`,
      mine: `${casperDone} completed`,
      href: '/app/casper',
      cta: 'Open Casper practice',
    },
  ];
  // Few UK medical schools use Casper, so UK applicants see it last and flagged.
  const areas = uk
    ? all.map((a) => (a.tag === 'Casper' ? { ...a, body: `Few UK medical schools use Casper: check your schools first. ${a.body}` } : a))
    : all;

  return (
    <div className="container-px py-12">
      <InterviewTabs active="overview" />
      <div className="mb-10 max-w-3xl">
        <p className="eyebrow mb-2">Interview prep</p>
        <h1 className="text-[clamp(2rem,4vw,2.8rem)] leading-tight text-navy mb-3">Nail the interviews.</h1>
        <p className="text-ink-soft text-lg">
          {uk
            ? 'Most UK medical schools interview with an MMI, and some still use a panel interview. Practise both with UK stations on ethics and law, the NHS, health inequalities, NHS values and your own experiences. Not sure which format your schools use? Check the'
            : 'Most medical schools interview with an MMI, and more are adding Casper. Practise both here. Not sure which your schools use? Check the'} <Link href="/pathway" className="underline underline-offset-4 hover:text-navy">Pathway Planner</Link>.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {areas.map((a) => (
          <Link key={a.href} href={a.href} className="panel p-6 flex flex-col hover:border-navy transition-colors">
            <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-teal-deep mb-3">{a.tag}</p>
            <h2 className="text-[1.45rem] leading-tight text-navy mb-2">{a.title}</h2>
            <p className="text-[15px] text-ink-soft leading-relaxed mb-5 flex-grow">{a.body}</p>
            <div className="flex items-center justify-between border-t border-line pt-4 text-[13px]">
              <span className="num text-ink-muted">{a.stat} · {a.mine}</span>
              <span className="font-semibold text-navy">{a.cta} →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
