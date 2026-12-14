// Small shared pieces for the guide pages.
import Link from 'next/link';
import { LAST_REVIEWED } from '@/lib/guide/shared';

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <div role="note" className={`rounded-lg border border-amber/40 bg-amber-soft ${compact ? 'px-4 py-3' : 'px-5 py-4'}`}>
      <p className="text-[14.5px] text-ink leading-relaxed">
        <strong className="font-semibold">Always check with the university.</strong> Entry rules, cut-offs, dates and fees change
        every year, and some figures here are from the last published cycle. Every entry links to its official source and shows
        when we last checked it (most recently {LAST_REVIEWED}). The university&apos;s own page is the final word.
      </p>
    </div>
  );
}

export function GuideCta() {
  return (
    <section className="bg-navy text-white">
      <div className="container-px py-14 md:py-16 grid md:grid-cols-[1.4fr_1fr] gap-8 items-end">
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-white/60 mb-3">Got your list? Now earn the place.</p>
          <h2 className="text-white leading-[1.08]" style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.6rem)' }}>
            Build the skills. Practise for real. Learn from every answer.
          </h2>
          <p className="text-white/70 mt-3 max-w-xl">
            Realistic UCAT questions and full mocks, frameworks for every question type, and MMI and Casper-style practice with feedback.
          </p>
        </div>
        <div className="md:justify-self-end">
          <Link href="/sign-up" className="btn btn-large bg-white text-navy hover:bg-mark">Start practising free</Link>
          <p className="text-white/60 text-[13.5px] mt-3">Free account. No card.</p>
        </div>
      </div>
    </section>
  );
}

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="font-mono text-[12px] text-ink-muted mb-5">
      {items.map((it, i) => (
        <span key={it.label}>
          {i > 0 && <span className="mx-1.5">/</span>}
          {it.href ? <Link href={it.href} className="hover:text-navy underline decoration-line-strong underline-offset-2">{it.label}</Link> : <span>{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}
