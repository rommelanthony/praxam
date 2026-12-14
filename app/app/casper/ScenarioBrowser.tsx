'use client';
import Link from 'next/link';
import { useState } from 'react';

type Item = { id: string; title: string; format: 'video' | 'typed'; kind: string; competencies: string[] };

const KIND_LABEL: Record<string, string> = { interpersonal: 'Interpersonal', personal: 'About you', quote: 'Quote', policy: 'Policy' };

export default function ScenarioBrowser({ items, locked = false }: { items: Item[]; locked?: boolean }) {
  const [format, setFormat] = useState<'all' | 'video' | 'typed'>('all');
  const shown = items.filter((i) => format === 'all' || i.format === format);
  return (
    <div>
      <div className="inline-flex rounded-pill border border-line bg-surface p-1 mb-4" role="tablist" aria-label="Format">
        {(['all', 'video', 'typed'] as const).map((f) => (
          <button key={f} role="tab" aria-selected={f === format} onClick={() => setFormat(f)} className={`px-4 py-2 rounded-pill text-[14px] font-semibold ${f === format ? 'bg-navy text-white' : 'text-ink-soft hover:text-navy'}`}>
            {f === 'all' ? 'All' : f === 'video' ? 'Video response' : 'Typed response'}
          </button>
        ))}
      </div>
      <ul className="grid md:grid-cols-2 gap-3">
        {shown.map((s) => (
          <li key={s.id} className="rounded-lg border border-line bg-surface p-4 flex flex-col gap-2">
            <div className="flex flex-wrap gap-2 text-[12px] font-semibold">
              <span className={`px-2 py-0.5 rounded-pill ${s.format === 'video' ? 'bg-navy text-white' : 'bg-teal-soft text-teal-deep'}`}>{s.format === 'video' ? 'Video' : 'Typed'}</span>
              <span className="px-2 py-0.5 rounded-pill bg-surface-cool text-ink-soft">{KIND_LABEL[s.kind] ?? s.kind}</span>
            </div>
            <div className="font-bold text-navy">{s.title}</div>
            <div className="text-[13px] text-ink-muted">{s.competencies.join(' · ')}</div>
            <Link href={locked ? '/pricing' : `/app/casper/session?scenario=${s.id}`} className="btn btn-ghost self-start">{locked ? 'Interview Pass' : 'Practise'}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
