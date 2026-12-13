'use client';
// One-tap region choice for new accounts. UCAT ANZ and UCAT (UK) report SJ
// differently and the interview advice differs, so ask once, early.
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegionPrompt() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function pick(region: 'ANZ' | 'UK') {
    setBusy(true);
    setErr('');
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ucatRegion: region }),
    });
    if (!res.ok) {
      setErr('Could not save. Try again, or set it on your account page.');
      setBusy(false);
      return;
    }
    router.refresh();
  }

  const btn = 'btn btn-outline';
  return (
    <div className="panel p-5 mb-8 flex flex-col md:flex-row md:items-center gap-4">
      <div className="flex-1">
        <p className="font-semibold text-navy">Where are you applying?</p>
        <p className="text-[14px] text-ink-soft">
          We use this to show your scores the way your UCAT reports them and to put the right interview prep first.
          You can change it later.
        </p>
        {err && <p className="text-[13px] text-red-700 mt-1">{err}</p>}
      </div>
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={() => pick('ANZ')} className={btn}>Australia / NZ</button>
        <button type="button" disabled={busy} onClick={() => pick('UK')} className={btn}>United Kingdom</button>
      </div>
    </div>
  );
}
