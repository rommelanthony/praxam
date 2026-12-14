import type { Metadata } from 'next';
import { pageMeta } from '@/lib/site/seo';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Crumbs } from '@/components/guide/Bits';
import CopyButton from '@/components/guide/CopyButton';
import { TEMPLATES, findTemplate } from '@/lib/guide/templates';

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const t = findTemplate(id);
  return t ? pageMeta({ title: `${t.title}: free medicine application template | PracXAM`, description: t.summary, path: `/pathway/templates/${t.id}` }) : {};
}

export default async function TemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = findTemplate(id);
  if (!t) notFound();
  return (
    <section className="py-10 md:py-14">
      <div className="container-px max-w-3xl">
        <Crumbs items={[{ href: '/pathway', label: 'Pathway Planner' }, { href: '/pathway/templates', label: 'Templates' }, { label: t.title }]} />
        <h1 className="font-display text-[clamp(1.9rem,3.6vw,2.5rem)] font-semibold text-navy leading-tight mb-2">{t.title}</h1>
        <p className="text-[16px] text-ink-soft mb-6">{t.summary}</p>

        <div className="panel p-5 mb-6">
          <p className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-1">Used for</p>
          <ul className="list-disc pl-5 text-[15px] space-y-0.5 mb-3">{t.usedFor.map((u) => <li key={u}>{u}</li>)}</ul>
          <p className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-1">Length</p>
          <p className="text-[15px]">{t.length}</p>
        </div>

        <h2 className="font-semibold text-navy text-[18px] mb-2">Tips</h2>
        <ul className="list-disc pl-5 text-[15px] text-ink leading-relaxed space-y-1 mb-8">{t.tips.map((x) => <li key={x}>{x}</li>)}</ul>

        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-navy text-[18px]">Template</h2>
          <CopyButton text={t.body} />
        </div>
        <pre className="panel p-5 text-[14px] leading-relaxed whitespace-pre-wrap font-mono text-ink overflow-x-auto">{t.body}</pre>

        <p className="text-[14px] text-ink-muted mt-6">
          Don&apos;t submit a template as-is. Admissions teams can spot copied statements, and many check them. Use it to organise your own words.
        </p>
        {['personal-statement', 'rural-statement', 'equity-statement'].includes(t.id) && (
          <div className="panel p-5 mt-6 border-navy">
            <p className="text-[15px]"><strong className="font-semibold text-navy">Written a draft?</strong> Get feedback on what panels look for, the lines to fix first and the questions an interviewer will ask.</p>
            <Link href={`/pathway/statement?kind=${t.id === 'rural-statement' ? 'rural' : t.id === 'equity-statement' ? 'equity' : 'anz'}`} className="inline-block mt-2 text-[14.5px] font-semibold text-teal-deep underline decoration-teal/40 underline-offset-4">Get statement feedback (with any pass) →</Link>
          </div>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/pathway?view=plan" className="btn btn-navy">Open my plan</Link>
          <Link href="/sign-up" className="btn btn-outline">Practise your interview answers</Link>
        </div>
      </div>
    </section>
  );
}
