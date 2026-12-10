'use client';
// On-screen basic calculator for QR and DM (as in the real UCAT).
// Draggable on desktop, docked at the bottom on mobile. Keyboard input works
// while the calculator has focus, so it never steals A–E answer shortcuts.
import { useReducer, useRef, useState, type PointerEvent as RPE } from 'react';
import { calcReducer, initialCalc, keyToCalc, type CalcKey } from '@/lib/exam/calc';

type Btn = { label: string; key: CalcKey; cls?: string; aria?: string };

const ROWS: Btn[][] = [
  [
    { label: 'MC', key: { t: 'mc' }, aria: 'Memory clear' },
    { label: 'MR', key: { t: 'mr' }, aria: 'Memory recall' },
    { label: 'M−', key: { t: 'm-' }, aria: 'Memory subtract' },
    { label: 'M+', key: { t: 'm+' }, aria: 'Memory add' },
  ],
  [
    { label: 'C', key: { t: 'clear' }, aria: 'Clear all' },
    { label: 'CE', key: { t: 'ce' }, aria: 'Clear entry' },
    { label: '⌫', key: { t: 'back' }, aria: 'Backspace' },
    { label: '÷', key: { t: 'op', op: '/' }, cls: 'op', aria: 'Divide' },
  ],
  [
    { label: '7', key: { t: 'digit', d: '7' } },
    { label: '8', key: { t: 'digit', d: '8' } },
    { label: '9', key: { t: 'digit', d: '9' } },
    { label: '×', key: { t: 'op', op: '*' }, cls: 'op', aria: 'Multiply' },
  ],
  [
    { label: '4', key: { t: 'digit', d: '4' } },
    { label: '5', key: { t: 'digit', d: '5' } },
    { label: '6', key: { t: 'digit', d: '6' } },
    { label: '−', key: { t: 'op', op: '-' }, cls: 'op', aria: 'Subtract' },
  ],
  [
    { label: '1', key: { t: 'digit', d: '1' } },
    { label: '2', key: { t: 'digit', d: '2' } },
    { label: '3', key: { t: 'digit', d: '3' } },
    { label: '+', key: { t: 'op', op: '+' }, cls: 'op', aria: 'Add' },
  ],
  [
    { label: '±', key: { t: 'sign' }, aria: 'Change sign' },
    { label: '0', key: { t: 'digit', d: '0' } },
    { label: '.', key: { t: 'dot' }, aria: 'Decimal point' },
    { label: '=', key: { t: 'eq' }, cls: 'eq', aria: 'Equals' },
  ],
  [
    { label: '√', key: { t: 'sqrt' }, aria: 'Square root' },
    { label: '%', key: { t: 'pct' }, aria: 'Percent' },
  ],
];

export default function Calculator({ onClose }: { onClose: () => void }) {
  const [s, press] = useReducer(calcReducer, initialCalc);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  function onDown(e: RPE<HTMLDivElement>) {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return;
    drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onMove(e: RPE<HTMLDivElement>) {
    if (!drag.current) return;
    setPos({
      x: Math.max(0, Math.min(window.innerWidth - 260, e.clientX - drag.current.dx)),
      y: Math.max(0, Math.min(window.innerHeight - 80, e.clientY - drag.current.dy)),
    });
  }

  return (
    <div
      ref={boxRef}
      role="dialog"
      aria-label="Calculator"
      tabIndex={-1}
      autoFocus
      onKeyDown={(e) => {
        const k = keyToCalc(e.key);
        if (k) { e.preventDefault(); e.stopPropagation(); press(k); }
      }}
      className="fixed z-40 w-[260px] bg-white border border-line rounded-xl shadow-2xl select-none outline-none bottom-4 right-4 sm:bottom-auto sm:right-auto"
      style={pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : { right: 16, bottom: 16 }}
    >
      <div
        className="flex items-center justify-between px-3 py-2 border-b border-line cursor-move bg-surface rounded-t-xl touch-none"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => { drag.current = null; }}
      >
        <span className="text-[12px] font-semibold text-ink-muted">Calculator{s.memory !== 0 ? ' · M' : ''}</span>
        <button type="button" onClick={onClose} aria-label="Close calculator" className="text-ink-muted hover:text-navy px-1">✕</button>
      </div>
      <div className="px-3 pt-3">
        <div className="bg-navy/5 rounded-md px-3 py-2 text-right font-mono text-[22px] text-navy tabular-nums overflow-hidden" aria-live="polite">
          {s.display}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-1.5 p-3">
        {ROWS.flat().map((b) => (
          <button
            key={b.label}
            type="button"
            aria-label={b.aria ?? b.label}
            onClick={() => { press(b.key); boxRef.current?.focus(); }}
            className={`h-10 rounded-md text-[15px] font-semibold transition-colors ${
              b.cls === 'eq' ? 'bg-teal-deep text-white hover:bg-teal-deep/90'
              : b.cls === 'op' ? 'bg-navy/10 text-navy hover:bg-navy/20'
              : 'bg-surface border border-line text-ink hover:border-teal-soft'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>
    </div>
  );
}
