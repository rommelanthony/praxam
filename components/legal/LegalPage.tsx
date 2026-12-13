// Shared shell for /privacy and /terms: plain reading layout with the site nav and footer.
import Nav from '@/components/Nav';
import { Footer } from '@/components/Sections';

export type LegalSection = { h: string; body: React.ReactNode };

export default function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: React.ReactNode; sections: LegalSection[] }) {
  return (
    <>
      <Nav />
      <main className="py-14 md:py-20">
        <div className="container-px max-w-3xl">
          <p className="section-eyebrow">Legal</p>
          <h1 className="section-title mb-2">{title}</h1>
          <p className="text-[13px] text-ink-muted mb-8">Last updated {updated}</p>
          <div className="text-[16px] text-ink leading-relaxed mb-10">{intro}</div>
          {sections.map((s) => (
            <section key={s.h} className="mb-8">
              <h2 className="text-[1.3rem] font-semibold text-navy mb-2">{s.h}</h2>
              <div className="text-[15.5px] text-ink-soft leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_a]:underline [&_a]:underline-offset-4">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
