'use client';
// One A4 sheet, printed single-sided and folded in half across the middle with the
// print outside. Top half = front cover. Bottom half = back, printed upside down so
// it reads the right way up when the folded card is turned over like a book.
import { useState } from 'react';
import Link from 'next/link';
import type { CardTheme } from '@/lib/billing/cardtheme';

type Props = {
  theme: CardTheme;
  code: string;
  sample: boolean;
  recipient: string;
  passName: string;
  blurb: string;
  lasts: string;
  backHref: string;
};

const RED = '#B3261E';
const GREEN = '#0F7B57';
const GOLD = '#C9A227';

function Snowflake({ size = 18, color = GREEN, style }: { size?: number; color?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={style}>
      <g stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none">
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a} 12 12)`}>
            <path d="M12 2v20" />
            <path d="M9 4.5l3 2.5 3-2.5M9 19.5l3-2.5 3 2.5" />
          </g>
        ))}
      </g>
    </svg>
  );
}

function Holly({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 64 48" aria-hidden="true">
      <path d="M32 26C24 14 12 12 4 16c5 2 6 7 3 11 6-1 9 3 9 8 5-5 11-6 16-9z" fill={GREEN} />
      <path d="M32 26c8-12 20-14 28-10-5 2-6 7-3 11-6-1-9 3-9 8-5-5-11-6-16-9z" fill="#0A5A40" />
      <circle cx="27" cy="29" r="5" fill={RED} />
      <circle cx="37" cy="29" r="5" fill={RED} />
      <circle cx="32" cy="22" r="5" fill="#D2382E" />
    </svg>
  );
}

function Star({ size = 14, color = GOLD, style }: { size?: number; color?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={style}>
      <path d="M12 1l2.9 7.1L22 9l-5.5 4.7L18.2 21 12 17.3 5.8 21l1.7-7.3L2 9l7.1-.9z" fill={color} />
    </svg>
  );
}

function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} aria-hidden="true">
      <use href="#praxam-mark" />
    </svg>
  );
}

function Wordmark() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2.2mm' }}>
      <Mark size={26} />
      <span className="font-display" style={{ fontSize: '17pt', fontWeight: 700, color: '#16181D', letterSpacing: '-0.01em' }}>
        Prac<span style={{ color: GREEN }}>XAM</span>
      </span>
    </div>
  );
}

export default function GiftCard(p: Props) {
  const xmas = p.theme === 'christmas';
  const [to, setTo] = useState(p.recipient);
  const [from, setFrom] = useState('');
  const [note, setNote] = useState(
    xmas ? 'Merry Christmas! So proud of you. Go get that offer.' : 'So proud of you. Go get that offer.',
  );
  const accent = xmas ? RED : GREEN;

  const panel: React.CSSProperties = {
    position: 'relative',
    width: '210mm',
    height: '148.5mm',
    padding: '14mm 16mm',
    boxSizing: 'border-box',
    overflow: 'hidden',
  };

  return (
    <div className="min-h-screen bg-paper print:bg-white">
      <style>{`
        @page { size: A4 portrait; margin: 0; }
        @media print {
          html, body { background: #fff !important; }
          body > svg { position: absolute; }
          .gc-sheet { box-shadow: none !important; margin: 0 !important; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>

      {/* Controls: screen only */}
      <div className="print:hidden container-px py-8 max-w-[210mm] mx-auto">
        <Link href={p.backHref} className="text-ink-soft text-sm underline underline-offset-4">← Back</Link>
        <h1 className="text-[clamp(1.6rem,3vw,2.1rem)] font-bold tracking-tight text-navy mt-3 mb-2">Print the gift card</h1>
        <p className="text-ink-soft mb-5">
          Add a note, print on A4 (single-sided, &ldquo;actual size&rdquo;), then fold along the dashed line with the print on the outside.
          Pop it in an envelope or under the tree.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 mb-3">
          <label className="block">
            <span className="text-sm font-medium text-ink">To</span>
            <input className="mt-1 w-full rounded-md border border-line-strong bg-white px-3 py-2" value={to} maxLength={40} onChange={(e) => setTo(e.target.value)} placeholder="Their name" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-ink">From</span>
            <input className="mt-1 w-full rounded-md border border-line-strong bg-white px-3 py-2" value={from} maxLength={40} onChange={(e) => setFrom(e.target.value)} placeholder="e.g. Mum and Dad" />
          </label>
        </div>
        <label className="block mb-5">
          <span className="text-sm font-medium text-ink">Message</span>
          <textarea className="mt-1 w-full rounded-md border border-line-strong bg-white px-3 py-2" rows={2} maxLength={180} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <button type="button" className="btn btn-navy btn-large" onClick={() => window.print()}>Print card</button>
        {p.sample && <p className="mt-3 text-sm text-ink-muted">This is a sample. The code on it doesn&apos;t work.</p>}
      </div>

      {/* The sheet */}
      <div className="overflow-x-auto pb-12 print:pb-0 print:overflow-visible">
        <div
          className="gc-sheet mx-auto bg-white shadow-lg"
          style={{ width: '210mm', height: '297mm', color: '#16181D' }}
        >
          {/* FRONT */}
          <section style={{ ...panel, borderBottom: '0.3mm dashed #C9C3B6' }}>
            {xmas ? (
              <>
                <div style={{ position: 'absolute', inset: '6mm', border: `1.2mm solid ${RED}`, borderRadius: '4mm' }} />
                <div style={{ position: 'absolute', inset: '8.5mm', border: `0.4mm solid ${GOLD}`, borderRadius: '3mm' }} />
                <Snowflake size={22} style={{ position: 'absolute', top: '16mm', right: '22mm' }} />
                <Snowflake size={14} color={RED} style={{ position: 'absolute', top: '30mm', right: '46mm' }} />
                <Star size={16} style={{ position: 'absolute', top: '22mm', right: '36mm' }} />
                <Snowflake size={16} style={{ position: 'absolute', bottom: '22mm', left: '24mm' }} />
                <Star size={12} style={{ position: 'absolute', bottom: '30mm', left: '40mm' }} />
                <Snowflake size={12} color={RED} style={{ position: 'absolute', top: '52mm', right: '18mm' }} />
                <Snowflake size={26} style={{ position: 'absolute', top: '64mm', right: '34mm', opacity: 0.8 }} />
                <Star size={12} color={RED} style={{ position: 'absolute', top: '82mm', right: '22mm' }} />
                <Snowflake size={14} color={GOLD} style={{ position: 'absolute', bottom: '20mm', right: '50mm' }} />
              </>
            ) : (
              <>
                <div style={{ position: 'absolute', inset: '6mm', border: '0.4mm solid #E2DED5', borderRadius: '4mm' }} />
                <div style={{ position: 'absolute', left: '6mm', top: '6mm', bottom: '6mm', width: '3mm', background: GREEN, borderRadius: '4mm 0 0 4mm' }} />
                <div style={{ position: 'absolute', right: '22mm', top: '20mm', width: '34mm', height: '34mm', borderRadius: '50%', background: '#FFE36E', opacity: 0.55 }} />
              </>
            )}

            <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', paddingLeft: xmas ? 0 : '4mm' }}>
              <Wordmark />
              <div style={{ marginTop: 'auto', marginBottom: 'auto' }}>
                {xmas && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3mm', marginBottom: '3mm' }}>
                    <Holly size={64} />
                    <span className="font-mono" style={{ fontSize: '9pt', letterSpacing: '0.2em', textTransform: 'uppercase', color: RED, fontWeight: 600 }}>
                      Christmas {new Date().getFullYear()}
                    </span>
                  </div>
                )}
                <p className="font-display" style={{ fontSize: '34pt', lineHeight: 1.05, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
                  {xmas ? 'Merry Christmas' : 'A gift for you'}
                  {to ? <>,<br /><span style={{ color: accent }}>{to}</span></> : '.'}
                </p>
                <p style={{ fontSize: '13pt', color: '#4A4D55', marginTop: '4mm', maxWidth: '130mm' }}>
                  You&apos;ve been given the <strong style={{ color: '#16181D' }}>PracXAM {p.passName}</strong>. {p.blurb}
                </p>
              </div>
              <p className="font-mono" style={{ fontSize: '9pt', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#80838C', margin: 0 }}>
                Turn over to unwrap it →
              </p>
            </div>
          </section>

          {/* BACK (upside down on the sheet) */}
          <section style={{ ...panel, transform: 'rotate(180deg)' }}>
            {xmas ? (
              <>
                <div style={{ position: 'absolute', inset: '6mm', border: `1.2mm solid ${RED}`, borderRadius: '4mm' }} />
                <div style={{ position: 'absolute', inset: '8.5mm', border: `0.4mm solid ${GOLD}`, borderRadius: '3mm' }} />
              </>
            ) : (
              <div style={{ position: 'absolute', inset: '6mm', border: '0.4mm solid #E2DED5', borderRadius: '4mm' }} />
            )}
            <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 72mm', gap: '10mm', height: '100%' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <p className="font-mono" style={{ fontSize: '8.5pt', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#80838C', margin: 0 }}>A note for you</p>
                <div style={{ marginTop: '3mm', borderLeft: `1mm solid ${accent}`, paddingLeft: '4mm', minHeight: '22mm' }}>
                  {to && <p style={{ margin: 0, fontSize: '11pt', color: '#4A4D55' }}>Dear {to},</p>}
                  <p className="font-display" style={{ margin: '1.5mm 0 0', fontSize: '15pt', lineHeight: 1.3, fontStyle: 'italic' }}>{note || '\u00a0'}</p>
                  {from && <p style={{ margin: '2mm 0 0', fontSize: '11pt', color: '#4A4D55' }}>Love, {from}</p>}
                </div>

                <p className="font-mono" style={{ fontSize: '8.5pt', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#80838C', margin: '8mm 0 0' }}>How to use it</p>
                <ol style={{ margin: '2.5mm 0 0', padding: 0, listStyle: 'none', fontSize: '11pt', lineHeight: 1.45 }}>
                  {[
                    <>Go to <strong>pracxam.com/redeem</strong></>,
                    <>Create a free account (or sign in) with <strong>your own email</strong></>,
                    <>Enter the code. Your pass starts that day.</>,
                  ].map((s, i) => (
                    <li key={i} style={{ display: 'flex', gap: '3mm', marginBottom: '1.8mm' }}>
                      <span style={{ flex: '0 0 6mm', height: '6mm', borderRadius: '50%', background: accent, color: '#fff', fontSize: '9pt', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <p style={{ marginTop: 'auto', fontSize: '8.5pt', color: '#80838C' }}>
                  {p.lasts}. One-off, nothing renews. Help: hello@pracxam.com
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ border: `0.6mm solid ${xmas ? GOLD : '#16181D'}`, borderRadius: '4mm', padding: '7mm 5mm', textAlign: 'center', background: xmas ? '#FFFBEA' : '#F6F4EF', position: 'relative' }}>
                  {xmas && <Star size={18} style={{ position: 'absolute', top: '-3mm', left: '50%', marginLeft: '-9px', background: '#fff' }} />}
                  <p className="font-mono" style={{ fontSize: '8.5pt', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#80838C', margin: 0 }}>Your gift code</p>
                  <p className="font-mono" style={{ fontSize: '17pt', fontWeight: 600, letterSpacing: '0.06em', margin: '3mm 0 0', whiteSpace: 'nowrap' }}>{p.code}</p>
                  <p style={{ fontSize: '9.5pt', color: '#4A4D55', margin: '3mm 0 0' }}>{p.passName}</p>
                  {p.sample && <p className="font-mono" style={{ fontSize: '8pt', color: RED, margin: '2mm 0 0', letterSpacing: '0.15em' }}>SAMPLE</p>}
                </div>
                <div style={{ marginTop: '8mm', display: 'flex', justifyContent: 'center' }}>
                  <Wordmark />
                </div>
                <p style={{ textAlign: 'center', fontSize: '9pt', color: '#80838C', margin: '1.5mm 0 0' }}>UCAT · MMI · Casper prep</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
