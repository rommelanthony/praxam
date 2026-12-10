// Pure state machine for the on-screen calculator (basic, like the UCAT one:
// + − × ÷, %, √, ±, memory). Left-to-right evaluation, no precedence,
// which is how a basic desk calculator behaves.
export type CalcState = {
  display: string;      // what is shown
  acc: number | null;   // accumulated value
  op: Op | null;        // pending operator
  fresh: boolean;       // next digit starts a new number
  memory: number;
  error: boolean;
};
export type Op = '+' | '-' | '*' | '/';
export type CalcKey =
  | { t: 'digit'; d: string } | { t: 'dot' } | { t: 'op'; op: Op } | { t: 'eq' }
  | { t: 'clear' } | { t: 'ce' } | { t: 'back' } | { t: 'sign' } | { t: 'pct' } | { t: 'sqrt' }
  | { t: 'mc' } | { t: 'mr' } | { t: 'm+' } | { t: 'm-' };

export const initialCalc: CalcState = { display: '0', acc: null, op: null, fresh: true, memory: 0, error: false };

function fmt(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  const r = Math.round(n * 1e10) / 1e10;
  const s = String(r);
  return s.length > 14 ? r.toPrecision(10).replace(/\.?0+(e|$)/, '$1') : s;
}

function apply(a: number, op: Op, b: number): number {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return b === 0 ? NaN : a / b;
  }
}

function withResult(s: CalcState, n: number, extra: Partial<CalcState> = {}): CalcState {
  const display = fmt(n);
  return { ...s, display, error: display === 'Error', fresh: true, ...extra };
}

export function calcReducer(s: CalcState, k: CalcKey): CalcState {
  if (s.error && k.t !== 'clear' && k.t !== 'ce') return s;
  const cur = parseFloat(s.display);
  switch (k.t) {
    case 'digit':
      if (s.fresh) return { ...s, display: k.d, fresh: false };
      if (s.display.replace(/[-.]/g, '').length >= 12) return s;
      return { ...s, display: s.display === '0' ? k.d : s.display + k.d };
    case 'dot':
      if (s.fresh) return { ...s, display: '0.', fresh: false };
      return s.display.includes('.') ? s : { ...s, display: s.display + '.' };
    case 'op': {
      if (s.op && s.acc != null && !s.fresh) {
        const r = apply(s.acc, s.op, cur);
        return withResult(s, r, { acc: r, op: k.op });
      }
      return { ...s, acc: s.op && s.fresh && s.acc != null ? s.acc : cur, op: k.op, fresh: true };
    }
    case 'eq': {
      if (!s.op || s.acc == null) return { ...s, fresh: true };
      return withResult(s, apply(s.acc, s.op, cur), { acc: null, op: null });
    }
    case 'clear': return { ...initialCalc, memory: s.memory };
    case 'ce': return { ...s, display: '0', fresh: true, error: false };
    case 'back':
      if (s.fresh) return s;
      return { ...s, display: s.display.length > 1 && s.display !== '-0' ? s.display.slice(0, -1).replace(/^-$/, '0') : '0' };
    case 'sign':
      return { ...s, display: s.display.startsWith('-') ? s.display.slice(1) : s.display === '0' ? '0' : '-' + s.display };
    case 'pct':
      // a + b% = a + (a × b/100); a × b% = a × b/100.
      return withResult(s, s.acc != null && (s.op === '+' || s.op === '-') ? (s.acc * cur) / 100 : cur / 100, { fresh: false });
    case 'sqrt':
      return withResult(s, cur < 0 ? NaN : Math.sqrt(cur));
    case 'mc': return { ...s, memory: 0 };
    case 'mr': return { ...s, display: fmt(s.memory), fresh: true };
    case 'm+': return { ...s, memory: s.memory + cur, fresh: true };
    case 'm-': return { ...s, memory: s.memory - cur, fresh: true };
  }
}

/** Map a keyboard key to a calculator key (null = not a calculator key). */
export function keyToCalc(key: string): CalcKey | null {
  if (/^[0-9]$/.test(key)) return { t: 'digit', d: key };
  if (key === '.' || key === ',') return { t: 'dot' };
  if (key === '+' || key === '-' || key === '*' || key === '/') return { t: 'op', op: key };
  if (key === 'x' || key === 'X') return { t: 'op', op: '*' };
  if (key === 'Enter' || key === '=') return { t: 'eq' };
  if (key === 'Backspace') return { t: 'back' };
  if (key === 'Escape') return { t: 'clear' };
  if (key === '%') return { t: 'pct' };
  return null;
}
