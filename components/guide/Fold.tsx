'use client';
// Collapsible section that opens itself when the URL hash points at it
// (e.g. links to /guide#tests from a school card).
import { useEffect, useRef } from 'react';

export default function Fold({ id, title, hint, children }: { id: string; title: string; hint?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const open = () => {
      if (window.location.hash === `#${id}` && ref.current) {
        ref.current.open = true;
        ref.current.scrollIntoView({ block: 'start' });
      }
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [id]);
  return (
    <details ref={ref} id={id} className="faq-item scroll-mt-20 group">
      <summary>
        <span>
          {title}
          {hint && <span className="block font-normal text-[14px] text-ink-muted mt-0.5">{hint}</span>}
        </span>
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}
