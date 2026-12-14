// Shared building blocks for the public exam and school guides.
import Link from 'next/link';

export function Faqs({ items, title = 'Common questions' }: { items: { q: string; a: string }[]; title?: string }) {
  return (
    <section className="py-12 md:py-16">
      <div className="container-px max-w-4xl">
        <h2 className="section-title !mb-6">{title}</h2>
        <div className="border-t border-line">
          {items.map((f) => (
            <details key={f.q} className="faq-item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Facts({ items }: { items: { k: string; v: string }[] }) {
  return (
    <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
      {items.map((f) => (
        <div key={f.k} className="border-t-2 border-navy pt-3">
          <dt className="font-mono text-[12px] uppercase tracking-wider text-ink-muted">{f.k}</dt>
          <dd className="font-display text-[1.6rem] font-semibold text-navy leading-tight mt-1">{f.v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Sources({ items, checked }: { items: { label: string; url: string }[]; checked: string }) {
  return (
    <p className="text-[13.5px] text-ink-muted mt-8">
      Sources:{' '}
      {items.map((s, i) => (
        <span key={s.url}>
          {i > 0 && ' · '}
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-navy">{s.label}</a>
        </span>
      ))}
      . Last checked {checked}.
    </p>
  );
}

export function RelatedLinks({ items }: { items: { href: string; label: string; sub?: string }[] }) {
  return (
    <section className="py-10 border-t border-line">
      <div className="container-px">
        <h2 className="font-mono text-[12px] uppercase tracking-wider text-ink-muted mb-4">Keep reading</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className="panel p-5 hover:border-navy transition-colors">
              <span className="font-semibold text-navy block">{i.label}</span>
              {i.sub && <span className="text-[14px] text-ink-soft">{i.sub}</span>}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
