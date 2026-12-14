import { pageMeta } from '@/lib/site/seo';
import Link from 'next/link';
import { Crumbs, GuideCta } from '@/components/guide/Bits';
import { TEMPLATES } from '@/lib/guide/templates';

export const metadata = pageMeta({
  title: 'Medicine application templates: personal statement, CV, referee email | PracXAM',
  description:
    'Free scaffolds for medicine applications in Australia, New Zealand and the UK: personal statements, rural and equity statements, a medicine CV, referee requests and school letters.',
  path: '/pathway/templates',
});

export default function TemplatesPage() {
  return (
    <>
      <section className="py-10 md:py-14">
        <div className="container-px max-w-4xl">
          <Crumbs items={[{ href: '/pathway', label: 'Pathway Planner' }, { label: 'Templates' }]} />
          <h1 className="font-display text-[clamp(2rem,4vw,2.8rem)] font-semibold text-navy leading-tight mb-3">Application templates</h1>
          <p className="section-sub mb-8">
            Scaffolds with prompts, not finished text. Panels want your own voice, and each school&apos;s questions and word limits come first.
          </p>
          <ul className="grid md:grid-cols-2 gap-4">
            {TEMPLATES.map((t) => (
              <li key={t.id}>
                <Link href={`/pathway/templates/${t.id}`} className="panel p-5 block h-full hover:border-navy transition-colors">
                  <h2 className="font-semibold text-navy text-[17px] mb-1">{t.title}</h2>
                  <p className="text-[14.5px] text-ink-soft mb-3">{t.summary}</p>
                  <p className="font-mono text-[12px] text-ink-muted">{t.length}</p>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/pathway/statement" className="panel p-5 mt-4 block border-navy hover:bg-surface transition-colors">
            <span className="font-mono text-[11.5px] uppercase tracking-wider text-teal-deep">Pass</span>
            <h2 className="font-semibold text-navy text-[17px] mb-1">Personal statement feedback</h2>
            <p className="text-[14.5px] text-ink-soft">Paste your UCAS or school statement. Get scores on what panels look for, the lines to fix first and likely interview questions. See a free sample.</p>
          </Link>
        </div>
      </section>
      <GuideCta />
    </>
  );
}
