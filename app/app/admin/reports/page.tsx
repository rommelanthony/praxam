// /app/admin/reports — question reports from students, grouped by question.
// Only for emails listed in the ADMIN_EMAILS env var; everyone else gets a 404.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { questionReports, questions } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { REPORT_REASON_LABEL, isAdminEmail } from '@/lib/reports/reasons';
import { SUBTEST_NAMES } from '@/lib/questions/labels';
import { resolveItem } from './actions';

export const metadata = { title: 'Question reports — PracXAM' };
export const dynamic = 'force-dynamic';

const STATUSES = ['open', 'fixed', 'dismissed'] as const;
type Status = (typeof STATUSES)[number];

export default async function ReportsAdminPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isAdminEmail(user.email)) notFound();

  const sp = await searchParams;
  const status: Status = (STATUSES as readonly string[]).includes(sp.status ?? '') ? (sp.status as Status) : 'open';

  const rows = await db.select().from(questionReports)
    .where(eq(questionReports.status, status))
    .orderBy(desc(questionReports.createdAt))
    .limit(500);

  // Group by item, most-reported first.
  const groups = new Map<string, { itemType: string; itemId: string; reports: typeof rows }>();
  for (const r of rows) {
    const k = `${r.itemType}:${r.itemId}`;
    if (!groups.has(k)) groups.set(k, { itemType: r.itemType, itemId: r.itemId, reports: [] });
    groups.get(k)!.reports.push(r);
  }
  const list = [...groups.values()].sort((a, b) => b.reports.length - a.reports.length);

  const ucatIds = list.filter((g) => g.itemType === 'ucat').map((g) => g.itemId);
  const qs = ucatIds.length
    ? await db.select({ id: questions.id, subtest: questions.subtest, topic: questions.topic, stem: questions.stem, correctAnswer: questions.correctAnswer })
      .from(questions).where(inArray(questions.id, ucatIds))
    : [];
  const qById = new Map(qs.map((q) => [q.id, q]));

  return (
    <div className="container-px py-10 max-w-4xl">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Admin</p>
      <h1 className="text-[clamp(1.6rem,3vw,2.1rem)] font-bold tracking-tight text-navy mb-2">Question reports</h1>
      <p className="text-ink-soft mb-5">
        {rows.length} {status} report{rows.length === 1 ? '' : 's'} across {list.length} item{list.length === 1 ? '' : 's'}.
        Closing an item marks all its {status === 'open' ? 'open' : status} reports at once.
      </p>

      <div className="flex gap-2 mb-6">
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={`/app/admin/reports?status=${s}`}
            className={`px-3 py-1.5 rounded-md border text-[13px] font-semibold capitalize ${s === status ? 'border-navy bg-navy text-white' : 'border-line text-navy hover:border-teal-soft'}`}
          >
            {s}
          </Link>
        ))}
      </div>

      {list.length === 0 && <p className="text-ink-muted">Nothing here.</p>}

      <div className="flex flex-col gap-4">
        {list.map((g) => {
          const q = qById.get(g.itemId);
          const counts = new Map<string, number>();
          g.reports.forEach((r) => counts.set(r.reason, (counts.get(r.reason) ?? 0) + 1));
          return (
            <div key={`${g.itemType}:${g.itemId}`} className="panel p-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-2">
                <span className="font-mono text-[13px] font-semibold text-navy">{g.itemId}</span>
                <span className="text-[12px] text-ink-muted">
                  {g.itemType.toUpperCase()}{q ? ` · ${SUBTEST_NAMES[q.subtest] ?? q.subtest}${q.topic ? ` · ${q.topic.replace(/_/g, ' ')}` : ''} · key ${q.correctAnswer ?? '—'}` : ''}
                </span>
                <span className="ml-auto text-[12px] font-semibold text-red-600">{g.reports.length} report{g.reports.length === 1 ? '' : 's'}</span>
              </div>
              {q && <p className="text-[14px] text-ink line-clamp-2 mb-3">{q.stem}</p>}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {[...counts].map(([reason, n]) => (
                  <span key={reason} className="text-[12px] px-2 py-0.5 rounded bg-amber-soft text-amber font-semibold">
                    {REPORT_REASON_LABEL[reason] ?? reason}{n > 1 ? ` ×${n}` : ''}
                  </span>
                ))}
              </div>
              <ul className="flex flex-col gap-1 mb-3 text-[13px]">
                {g.reports.map((r) => (
                  <li key={r.id} className="text-ink-soft">
                    <span className="font-mono text-[11px] text-ink-muted mr-2">
                      {r.createdAt.toISOString().slice(0, 16).replace('T', ' ')} · {r.source} · {r.userId ? 'student' : 'anonymous'}
                    </span>
                    {r.comment ? <span className="text-ink">“{r.comment}”</span> : <span className="italic">no comment</span>}
                    {r.adminNote && <span className="ml-2 text-teal-deep">Note: {r.adminNote}</span>}
                  </li>
                ))}
              </ul>
              <form action={resolveItem} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="itemType" value={g.itemType} />
                <input type="hidden" name="itemId" value={g.itemId} />
                <input type="hidden" name="from" value={status} />
                {status === 'open' ? (
                  <>
                    <input name="note" placeholder="Note (optional)" className="flex-1 min-w-[10rem] rounded-md border border-line px-2 py-1.5 text-[13px]" />
                    <button name="status" value="fixed" className="px-3 py-1.5 rounded-md bg-teal-deep text-white text-[13px] font-semibold">Mark fixed</button>
                    <button name="status" value="dismissed" className="px-3 py-1.5 rounded-md border border-line text-navy text-[13px] font-semibold">Dismiss</button>
                  </>
                ) : (
                  <button name="status" value="open" className="px-3 py-1.5 rounded-md border border-line text-navy text-[13px] font-semibold">Reopen</button>
                )}
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}
