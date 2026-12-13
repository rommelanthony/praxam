'use client';
// Pathway Planner: one flow for finding schools and planning applications.
// "Find schools" = country → (state) → school cards with "Add to my plan".
// "My plan" = timeline, checklist, portals and templates for what was added.
// ?view=plan opens the plan; ?year=&add= (share links, old /guide/planner links)
// merge into the saved plan.
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { usePlan } from '@/lib/guide/usePlan';
import GuideExplorer from './GuideExplorer';
import PlanView from './PlanView';

type View = 'find' | 'plan';

export default function Pathway() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const store = usePlan();
  const view: View = params.get('view') === 'plan' ? 'plan' : 'find';
  const top = useRef<HTMLDivElement>(null);

  // Merge shared-link params into the saved plan once it has loaded.
  const merged = useRef(false);
  useEffect(() => {
    if (!store.loaded || merged.current) return;
    merged.current = true;
    const add = (params.get('add') ?? '').split(',').filter(Boolean);
    const y = Number(params.get('year'));
    if (add.length) store.add(add);
    if (y >= 2020 && y <= 2040) store.setYear(y);
    if (add.length || params.get('year')) {
      const q = new URLSearchParams(window.location.search);
      q.delete('add');
      q.delete('year');
      router.replace(`${pathname}?${q.toString()}`, { scroll: false });
    }
  }, [store, params, pathname, router]);

  function go(v: View) {
    const q = new URLSearchParams(window.location.search);
    if (v === 'plan') q.set('view', 'plan');
    else q.delete('view');
    router.replace(`${pathname}?${q.toString()}`, { scroll: false });
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => thisYear + i);
  const n = store.ids.length;

  return (
    <div ref={top} className="scroll-mt-20">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5 print:hidden">
        <div role="tablist" aria-label="Pathway Planner" className="inline-flex rounded-lg border border-line-strong bg-surface p-1">
          {([
            ['find', '1', 'Find schools'],
            ['plan', '2', n ? `My plan (${n})` : 'My plan'],
          ] as [View, string, string][]).map(([v, num, label]) => (
            <button
              key={v}
              role="tab"
              type="button"
              aria-selected={view === v}
              onClick={() => go(v)}
              className={`flex items-center gap-2 rounded-md px-4 py-2 text-[15px] transition-colors ${view === v ? 'bg-navy text-white font-semibold' : 'text-ink-soft hover:text-navy'}`}
            >
              <span className={`num w-5 h-5 rounded-full grid place-items-center text-[11.5px] ${view === v ? 'bg-white text-navy' : 'bg-surface-cool text-ink-soft'}`}>{num}</span>
              {label}
            </button>
          ))}
          <Link
            href="/pathway/experiences"
            className="flex items-center gap-2 rounded-md px-4 py-2 text-[15px] text-ink-soft hover:text-navy transition-colors"
          >
            <span className="num w-5 h-5 rounded-full grid place-items-center text-[11.5px] bg-surface-cool text-ink-soft">3</span>
            Experiences
          </Link>
        </div>
        <label className="flex items-center gap-2 text-[14.5px] text-ink-soft">
          I finish school in
          <select
            value={store.year}
            onChange={(e) => store.setYear(Number(e.target.value))}
            className="rounded-md border border-line-strong bg-surface px-2.5 py-1.5 text-[15px] text-ink font-semibold focus:outline-none focus:shadow-glow focus:border-teal"
          >
            {[...new Set([store.year, ...years])].sort().map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
      </div>
      <p className="text-[13px] text-ink-muted -mt-3 mb-5 print:hidden">Year 12 in Australia; Year 13 in New Zealand, England, Wales and Northern Ireland; S6 in Scotland. Already at uni? Pick the year you finished school.</p>

      <div hidden={view !== 'find'}>
        <GuideExplorer onOpenPlan={() => go('plan')} />
      </div>
      {view === 'plan' && <PlanView store={store} onBrowse={() => go('find')} />}
    </div>
  );
}
