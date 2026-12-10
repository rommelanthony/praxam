// One drill round: items are chosen here on the server (once) so the client gets a stable list.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { currentUser } from '@/lib/mmi/server';
import { getBank, includeStaging, isEdition, type Edition } from '@/lib/mmi/content';
import { getDrill } from '@/lib/mmi/train/types';
import { buildRound } from '@/lib/mmi/train/items';
import { drillAccess, recentItemIds } from '@/lib/mmi/train/server';
import ProLink from '../ProLink';
import DrillRunner from './DrillRunner';
import LadderRunner from './LadderRunner';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ drill: string }> }) {
  const d = getDrill((await params).drill);
  return { title: `${d?.title ?? 'Drill'} — MMI Train — PracXAM` };
}

export default async function DrillPage({ params, searchParams }: { params: Promise<{ drill: string }>; searchParams: Promise<{ edition?: string }> }) {
  const info = getDrill((await params).drill);
  if (!info) notFound();
  const sp = await searchParams;
  const edition: Edition = isEdition(sp.edition) ? sp.edition : 'nz';
  const { user } = await currentUser();
  if (!user) return null;

  const access = await drillAccess(user.id, info.key);
  if (!access.allowed) {
    return (
      <div className="container-px py-16 max-w-[640px]">
        <h1 className="text-[1.8rem] font-bold text-navy mb-2">{info.title}</h1>
        <p className="text-ink-soft mb-6">
          {access.reason === 'pro_only' ? 'This drill is part of PracXAM Pro.' : 'You’ve used today’s free rounds. They reset 24 hours after each round.'}
        </p>
        <div className="flex gap-3">
          <ProLink title={access.reason === 'pro_only' ? `${info.title} is part of Pro` : 'You’ve used today’s free rounds'} label="See Pro" />
          <Link href={`/app/interview/train?edition=${edition}`} className="btn btn-ghost">Back to Train</Link>
        </div>
      </div>
    );
  }

  const bank = getBank(edition, { staging: includeStaging() });
  const items = buildRound(info.key, bank, { staging: includeStaging(), recent: await recentItemIds(user.id, info.key) });
  if (!items.length) notFound();

  const first = items[0];
  if (first.kind === 'ladder') return <LadderRunner drill={info} edition={edition} item={first} />;
  return <DrillRunner drill={info} edition={edition} items={items} roundsLeft={access.roundsLeft} pro={access.plan === 'pro'} />;
}
