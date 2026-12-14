'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { openPaywall } from '@/components/PaywallModal';

export default function StartMockButton({ label }: { label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function start() {
    setBusy(true);
    setError('');
    const res = await fetch('/api/mock', { method: 'POST' });
    const data = await res.json().catch(() => ({}));
    if (data.paywall) {
      openPaywall({
        title: "You've used your free mock exam",
        body: <>Full mocks build the stamina you need on test day. A UCAT Pass gives unlimited mocks with fresh questions each time, for one payment.</>,
      });
      setBusy(false);
      return;
    }
    if (!res.ok || !data.id) {
      setError(data.error ?? 'Could not start the mock. Try again.');
      setBusy(false);
      return;
    }
    router.push(`/app/mock/${data.id}`);
  }

  return (
    <div>
      <button type="button" onClick={start} disabled={busy} className="btn btn-teal disabled:opacity-60">
        {busy ? 'Building your mock…' : label}
      </button>
      {error && <p className="mt-2 text-[14px] text-red-600">{error}</p>}
    </div>
  );
}
