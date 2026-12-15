'use client';
// Small, quiet "Report" link next to a question. Opens a little popover with a
// reason dropdown and an optional comment. Works mid-exam without touching the
// timer or the answer state (the popover is role="dialog", which the exam
// keyboard shortcuts ignore).
import { useEffect, useId, useRef, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { COMMENT_MAX, REPORT_REASONS, type ReportItemType, type ReportReason, type ReportSource } from '@/lib/reports/reasons';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function ReportQuestion({
  itemId,
  source,
  itemType = 'ucat',
  align = 'right',
  className = '',
}: {
  itemId: string;
  source: ReportSource;
  itemType?: ReportItemType;
  /** Which edge the popover lines up with. */
  align?: 'left' | 'right';
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const wrap = useRef<HTMLDivElement>(null);
  const select = useRef<HTMLSelectElement>(null);
  const id = useId();

  // Each question gets a fresh control.
  useEffect(() => {
    setOpen(false); setReason(''); setComment(''); setStatus('idle'); setError('');
  }, [itemId]);

  useEffect(() => {
    if (!open) return;
    select.current?.focus();
    const onDown = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey, true); };
  }, [open]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!reason || status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemType, itemId, source, reason, comment: comment.trim() || undefined }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? 'Could not send. Please try again.');
        setStatus('error');
        return;
      }
      setStatus('sent');
      setTimeout(() => setOpen(false), 1600);
    } catch {
      setError('Could not send. Please try again.');
      setStatus('error');
    }
  }

  if (status === 'sent' && !open) {
    return (
      <span className={`inline-flex items-center gap-1 text-[12px] text-ink-muted ${className}`} role="status">
        <CircleAlert className="w-3.5 h-3.5" aria-hidden /> Reported, thanks
      </span>
    );
  }

  return (
    <div ref={wrap} className={`relative inline-block ${className}`} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? `${id}-pop` : undefined}
        title="Report a problem with this question"
        className="inline-flex items-center gap-1 px-1.5 py-1 rounded text-[12px] text-ink-muted hover:text-navy hover:bg-navy/5 transition-colors"
      >
        <CircleAlert className="w-3.5 h-3.5" aria-hidden />
        Report
      </button>

      {open && (
        <div
          id={`${id}-pop`}
          role="dialog"
          aria-label="Report a problem with this question"
          className={`absolute z-40 top-full mt-1 w-[min(18rem,calc(100vw-2rem))] rounded-lg border border-line bg-white shadow-lg p-3 text-left ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          {status === 'sent' ? (
            <p className="text-[13px] text-navy py-2" role="status">Thanks. We&apos;ll check this question.</p>
          ) : (
            <form onSubmit={send}>
              <label htmlFor={`${id}-reason`} className="block text-[12px] font-semibold text-navy mb-1">What&apos;s wrong?</label>
              <select
                id={`${id}-reason`}
                ref={select}
                value={reason}
                onChange={(e) => setReason(e.target.value as ReportReason)}
                className="w-full rounded-md border border-line bg-white px-2 py-1.5 text-[13px] text-ink focus:border-teal-deep focus:outline-none"
              >
                <option value="" disabled>Choose a reason</option>
                {REPORT_REASONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
              <label htmlFor={`${id}-comment`} className="block text-[12px] font-semibold text-navy mt-2.5 mb-1">
                Details <span className="font-normal text-ink-muted">(optional)</span>
              </label>
              <textarea
                id={`${id}-comment`}
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, COMMENT_MAX))}
                rows={2}
                placeholder="e.g. I think the answer should be C because…"
                className="w-full rounded-md border border-line px-2 py-1.5 text-[13px] text-ink resize-y focus:border-teal-deep focus:outline-none"
              />
              {error && <p className="text-[12px] text-red-600 mt-1.5">{error}</p>}
              <div className="flex items-center justify-end gap-2 mt-2.5">
                <button type="button" onClick={() => setOpen(false)} className="px-2.5 py-1 rounded text-[12px] text-ink-muted hover:text-navy">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!reason || status === 'sending'}
                  className="px-3 py-1 rounded-md bg-navy text-white text-[12px] font-semibold disabled:opacity-40"
                >
                  {status === 'sending' ? 'Sending…' : 'Send report'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
