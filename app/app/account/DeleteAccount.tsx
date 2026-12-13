'use client';
// Self-serve account deletion. Typed confirmation, no browser dialogs.
import { useState } from 'react';

export default function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function del() {
    setBusy(true);
    setErr('');
    const res = await fetch('/api/account', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: text }) });
    if (res.ok) {
      window.location.href = '/';
      return;
    }
    const j = await res.json().catch(() => ({}));
    setErr(j.error || 'Something went wrong. Try again.');
    setBusy(false);
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn btn-outline text-red-700">
        Delete my account
      </button>
    );
  }
  return (
    <div className="border border-red-300 rounded-md p-4 bg-red-50/40">
      <p className="text-[14.5px] text-ink mb-3">
        This permanently deletes your account, practice history, mocks, interview recordings and feedback, saved plans and
        journal. It cannot be undone. Type <strong className="font-mono">DELETE</strong> to confirm.
      </p>
      <div className="flex flex-wrap gap-2 items-center">
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Type DELETE to confirm" className="border border-line-strong rounded-md px-3 py-2 font-mono text-[14px] w-40" />
        <button type="button" disabled={text !== 'DELETE' || busy} onClick={del} className="btn bg-red-700 text-white hover:bg-red-800">
          {busy ? 'Deleting…' : 'Delete permanently'}
        </button>
        <button type="button" disabled={busy} onClick={() => { setOpen(false); setText(''); setErr(''); }} className="btn btn-ghost">Cancel</button>
      </div>
      {err && <p className="text-[13px] text-red-700 mt-2">{err}</p>}
    </div>
  );
}
