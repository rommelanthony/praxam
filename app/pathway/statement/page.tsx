import { pageMeta } from '@/lib/site/seo';
import Link from 'next/link';
import StatementFeedback, { type Access } from '@/components/guide/StatementFeedback';
import { Crumbs } from '@/components/guide/Bits';
import { currentUser } from '@/lib/mmi/server';
import { getPlan } from '@/lib/mmi/train/server';
import { STATEMENT_KINDS, type StatementKind } from '@/lib/guide/statement';

export const dynamic = 'force-dynamic';

export const metadata = pageMeta({
  title: 'Medicine personal statement feedback: UCAS and school statements | PracXAM',
  description:
    'Feedback on your medicine personal statement from an AI coach trained on what panels look for: motivation, insight, reflection and the questions an interviewer will ask. UCAS, Australian and New Zealand statements.',
  path: '/pathway/statement',
});

async function access(): Promise<Access> {
  try {
    const { user } = await currentUser();
    if (!user) return 'signed-out';
    return (await getPlan(user.id, 'any')) === 'pro' ? 'pro' : 'free';
  } catch {
    return 'signed-out';
  }
}

export default async function StatementPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  const initialKind = kind && kind in STATEMENT_KINDS ? (kind as StatementKind) : undefined;
  return (
    <>
      <section className="pt-12 md:pt-16 pb-6">
        <div className="container-px">
          <Crumbs items={[{ href: '/pathway', label: 'Pathway Planner' }, { href: '/pathway/templates', label: 'Templates' }, { label: 'Statement feedback' }]} />
          <p className="section-eyebrow">Pathway Planner · Personal statement · With any pass</p>
          <h1 className="hero-title max-w-3xl !mb-4">Make your <span className="hl">personal statement</span> sound like you, only sharper.</h1>
          <p className="hero-sub !max-w-2xl !mb-2">
            Paste your draft. Get a score on what panels look for, the lines to fix first, clichés to cut and the questions an interviewer will ask about it.
          </p>
          <p className="text-[14.5px] text-ink-muted max-w-2xl">
            No draft yet? Start with the free <Link href="/pathway/templates/personal-statement" className="underline underline-offset-2">personal statement template</Link>.
          </p>
        </div>
      </section>
      <section className="pb-14">
        <div className="container-px">
          <StatementFeedback access={await access()} initialKind={initialKind} />
        </div>
      </section>
    </>
  );
}
