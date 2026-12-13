// Guided station, pass 1: plan the answer with the framework on screen, untimed.
// Pass 2 is a real timed attempt (the normal single-station runner); the results
// page then compares it with the last attempt at the same station (pass 3 = retry).
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { currentUser, getSeenStationIds } from '@/lib/mmi/server';
import { getBank, includeStaging, isEdition, type Edition } from '@/lib/mmi/content';
import { stationType } from '@/lib/mmi/train/types';
import { studyData } from '@/lib/mmi/train/study';
import { getPlan } from '@/lib/mmi/train/server';
import ProLink from '../../ProLink';
import GuidedPrep from './GuidedPrep';

export const metadata = { title: 'Guided station — MMI Train — PracXAM' };
export const dynamic = 'force-dynamic';

export default async function GuidedStationPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edition?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const edition: Edition = isEdition(sp.edition) ? sp.edition : 'nz';
  const { user } = await currentUser();
  if (!user) return null;

  if ((await getPlan(user.id)) !== 'pro') {
    return (
      <div className="container-px py-16 max-w-[640px]">
        <h1 className="text-[1.8rem] font-bold text-navy mb-2">Guided station</h1>
        <p className="text-ink-soft mb-6">Guided stations are part of the Interview Pass.</p>
        <div className="flex gap-3">
          <ProLink title="Guided stations are part of the Interview Pass" label="See the Interview Pass" />
          <Link href={`/app/interview/train?edition=${edition}`} className="btn btn-ghost">Back to Train</Link>
        </div>
      </div>
    );
  }

  const bank = getBank(edition, { staging: includeStaging() });
  if (id === 'random') {
    const seen = await getSeenStationIds(user.id);
    const pool = bank.stations.filter((s) => s.style === 'core' && stationType(s));
    const guided = pool.filter((s) => s.guide);
    const base = guided.length ? guided : pool;
    const fresh = base.filter((s) => !seen.has(s.id));
    const pick = (fresh.length ? fresh : base)[Math.floor(Math.random() * (fresh.length || base.length))];
    if (!pick) notFound();
    redirect(`/app/interview/train/station/${encodeURIComponent(pick.id)}?edition=${edition}`);
  }

  const st = bank.stations.find((s) => s.id === id);
  const data = st ? studyData(st, edition) : null;
  if (!st || !data) notFound();

  return <GuidedPrep edition={edition} station={{ id: st.id, title: st.title, domain: st.domain, scenario: st.scenario, question: st.question, table: st.table ?? null }} data={data} />;
}
