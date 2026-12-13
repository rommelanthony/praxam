'use client';
// Button that opens the Pro upgrade modal for locked drills.
import { openPaywall } from '@/components/PaywallModal';

export default function ProLink({ title, label }: { title: string; label: string }) {
  return (
    <button
      type="button"
      className="btn btn-navy"
      onClick={() =>
        openPaywall({
          title,
          body: <>Free accounts get 3 rounds a day of Spot the type, Fix the line and Opening sprint. The Interview Pass unlocks every drill with no daily limit.</>,
        })
      }
    >
      {label}
    </button>
  );
}
