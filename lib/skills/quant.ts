// Quantitative skills trainer: generated drills for UCAT QR (and the maths in DM).
// Every item is built from random numbers chosen so the answer is exact, and each
// distractor is a mistake students really make (decimal slip, wrong base, etc.).
import type { DrillDef, Rng, SkillItem, TableData } from './types';
import { fmt, int, money, pick, round, shuffle, withKey } from './rng';

let seq = 0;
const nid = (k: string) => `${k}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

/** Build 4 distinct numeric options from a correct value and candidate mistakes. */
function numOptions(rng: Rng, correct: number, candidates: number[], show: (n: number) => string) {
  const c = show(correct);
  const seen = new Set([c]);
  const ds: string[] = [];
  for (const x of candidates) {
    if (!Number.isFinite(x) || x <= 0) continue;
    const s = show(x);
    if (!seen.has(s)) { seen.add(s); ds.push(s); }
    if (ds.length === 3) break;
  }
  // Pad with near misses if the mistakes collided.
  const nudges = [1.1, 0.9, 1.2, 0.8, 1.25, 0.75, 1.5, 0.5];
  for (let i = 0; ds.length < 3 && i < nudges.length; i++) {
    const s = show(correct * nudges[i]);
    if (!seen.has(s)) { seen.add(s); ds.push(s); }
  }
  return withKey(rng, c, ds);
}

const pct = (n: number, dp = 0) => `${fmt(n, dp)}%`;

// ---------------------------------------------------------------- mental maths
function mental(rng: Rng): SkillItem {
  const kind = pick(rng, ['add', 'sub', 'mul', 'mul11', 'mul25', 'div', 'sq', 'dec', 'frac'] as const);
  const base = { id: nid('mm'), tolerance: 0 };
  switch (kind) {
    case 'add': {
      const a = int(rng, 120, 899), b = int(rng, 45, 699);
      return { ...base, prompt: `${a} + ${b}`, answerValue: a + b, topic: 'Adding',
        explain: `Add the hundreds, then the rest: ${a} + ${b - (b % 100)} = ${a + b - (b % 100)}, then + ${b % 100} = ${a + b}.` };
    }
    case 'sub': {
      const a = int(rng, 300, 999), b = int(rng, 48, a - 50);
      const h = b - (b % 100);
      return { ...base, prompt: `${a} − ${b}`, answerValue: a - b, topic: 'Subtracting',
        explain: h ? `Take the hundreds first: ${a} − ${h} = ${a - h}, then − ${b % 100} = ${a - b}.` : `Count up from ${b} to ${a}: that gap is ${a - b}.` };
    }
    case 'mul': {
      const a = int(rng, 13, 98), b = int(rng, 3, 9);
      const t = a - (a % 10);
      return { ...base, prompt: `${a} × ${b}`, answerValue: a * b, topic: 'Multiplying',
        explain: `Split it: ${t} × ${b} = ${t * b}, ${a % 10} × ${b} = ${(a % 10) * b}; total ${a * b}.` };
    }
    case 'mul11': {
      const a = int(rng, 12, 89);
      return { ...base, prompt: `${a} × 11`, answerValue: a * 11, topic: 'Multiplying',
        explain: `×11 is ×10 plus one more: ${a * 10} + ${a} = ${a * 11}.` };
    }
    case 'mul25': {
      const a = int(rng, 6, 48) * 2;
      return { ...base, prompt: `${a} × 25`, answerValue: a * 25, topic: 'Multiplying',
        explain: `×25 is ×100 then ÷4: ${a * 100} ÷ 4 = ${a * 25}.` };
    }
    case 'div': {
      const d = int(rng, 3, 12), q = int(rng, 12, 85);
      return { ...base, prompt: `${d * q} ÷ ${d}`, answerValue: q, topic: 'Dividing',
        explain: `Check by multiplying back: ${q} × ${d} = ${d * q}.` };
    }
    case 'sq': {
      const a = int(rng, 11, 25);
      return { ...base, prompt: `${a}²`, answerValue: a * a, topic: 'Squares',
        explain: `${a}² = (${a - (a % 10)} + ${a % 10})² = ${(a - (a % 10)) ** 2} + ${2 * (a - (a % 10)) * (a % 10)} + ${(a % 10) ** 2} = ${a * a}. Squares to 25 are worth knowing by heart.` };
    }
    case 'dec': {
      const d = pick(rng, [0.2, 0.4, 0.5, 0.6, 0.8, 1.5, 2.5]);
      const n = int(rng, 4, 40) * 5;
      return { ...base, prompt: `${d} × ${n}`, answerValue: round(d * n, 2), tolerance: 0.001, topic: 'Decimals',
        explain: `${d} is ${round(d * 10)}/10, so work out ${round(d * 10)} × ${n} = ${round(d * 10) * n}, then ÷10 = ${fmt(d * n)}.` };
    }
    case 'frac': {
      const [num, den] = pick(rng, [[1, 4], [3, 4], [2, 5], [3, 5], [3, 8], [5, 8], [2, 3], [5, 6], [7, 10]] as const);
      const n = den * int(rng, 6, 60);
      return { ...base, prompt: `${num}/${den} of ${n}`, answerValue: (n / den) * num, topic: 'Fractions',
        explain: `Divide by the bottom, multiply by the top: ${n} ÷ ${den} = ${n / den}, × ${num} = ${(n / den) * num}.` };
    }
  }
}

// ------------------------------------------------------- percentages and ratios
function percent(rng: Rng): SkillItem {
  const kind = pick(rng, ['of', 'change', 'reverse', 'ratio', 'successive', 'share'] as const);
  const id = nid('pc');
  switch (kind) {
    case 'of': {
      const p = pick(rng, [5, 12.5, 15, 17.5, 20, 35, 45, 60, 75, 120, 135]);
      const n = int(rng, 4, 60) * 40;
      const v = (p * n) / 100;
      return { id, topic: '% of', prompt: `What is ${p}% of ${fmt(n)}?`,
        ...numOptions(rng, v, [v / 10, n + v, n - v, v * 10], (x) => fmt(x, 2)),
        explain: `10% of ${fmt(n)} is ${fmt(n / 10)}. ${p}% = ${p / 10} × ${fmt(n / 10)} = ${fmt(v, 2)}.` };
    }
    case 'change': {
      const a = int(rng, 4, 40) * 100;
      const up = rng() < 0.6;
      const p = pick(rng, [4, 8, 12, 15, 20, 24, 28, 32, 36, 40, 60]);
      const b = up ? a * (1 + p / 100) : a * (1 - p / 100);
      const diff = Math.abs(b - a);
      return { id, topic: '% change',
        prompt: `A clinic's monthly appointments went from ${fmt(a)} to ${fmt(b)}. What is the percentage ${up ? 'increase' : 'decrease'}?`,
        ...numOptions(rng, p, [(diff / b) * 100, (b / a) * 100, diff / 10, p * 2], (x) => pct(x, 1)),
        explain: `% change = change ÷ original × 100 = ${fmt(diff)} ÷ ${fmt(a)} × 100 = ${p}%. Dividing by the new value (${fmt(b)}) is the classic mistake.` };
    }
    case 'reverse': {
      const o = int(rng, 4, 40) * 20;
      const up = rng() < 0.5;
      const p = pick(rng, [10, 20, 25, 40, 50]);
      const v = o * (up ? 1 + p / 100 : 1 - p / 100);
      const wrong = up ? v * (1 - p / 100) : v * (1 + p / 100);
      return { id, topic: 'Reverse %',
        prompt: `After a ${p}% ${up ? 'rise' : 'discount'}, a price is ${money(v)}. What was it before the ${up ? 'rise' : 'discount'}?`,
        ...numOptions(rng, o, [wrong, up ? v - p : v + p, v * (up ? 1 + p / 100 : 1 - p / 100)], money),
        explain: `The new price is ${up ? 100 + p : 100 - p}% of the original, so divide: ${money(v)} ÷ ${round((up ? 100 + p : 100 - p) / 100, 2)} = ${money(o)}. Taking ${p}% off the new price gives the wrong base.` };
    }
    case 'ratio': {
      const a = int(rng, 1, 5), b = int(rng, 2, 7), c = rng() < 0.4 ? int(rng, 1, 4) : 0;
      const parts = a + b + c;
      const total = parts * int(rng, 6, 60) * 5;
      const unit = total / parts;
      const ratio = c ? `${a}:${b}:${c}` : `${a}:${b}`;
      const names = c ? ['Ana', 'Ben', 'Caz'] : ['Ana', 'Ben'];
      const who = pick(rng, c ? [0, 1, 2] : [0, 1]);
      const share = [a, b, c][who] * unit;
      return { id, topic: 'Ratios',
        prompt: `${money(total)} is shared between ${names.join(', ').replace(/, ([^,]*)$/, ' and $1')} in the ratio ${ratio}. How much does ${names[who]} get?`,
        ...numOptions(rng, share, [total / [a, b, c][who], (total * [a, b, c][who]) / (parts - [a, b, c][who]), total / names.length, ([a, b, c][who] + 1) * unit], money),
        explain: `${parts} parts in total, so one part is ${money(total)} ÷ ${parts} = ${money(unit)}. ${names[who]} has ${[a, b, c][who]} part${[a, b, c][who] > 1 ? 's' : ''}: ${money(share)}.` };
    }
    case 'successive': {
      const x = pick(rng, [10, 20, 25, 30, 50]), y = pick(rng, [10, 20, 25, 40]);
      const net = ((1 + x / 100) * (1 - y / 100) - 1) * 100;
      const show = (n: number) => (Math.abs(n) < 0.05 ? 'No change' : `${n > 0 ? '+' : '−'}${fmt(Math.abs(n), 1)}%`);
      const c = show(net);
      const ds = [show(x - y), show(-net === 0 ? 5 : -net), show(x + y), show(net + 5), show(net - 5)].filter((s, i, a) => s !== c && a.indexOf(s) === i);
      return { id, topic: 'Successive %',
        prompt: `A price rises by ${x}% and then falls by ${y}%. What is the overall change?`,
        ...withKey(rng, c, ds),
        explain: `Multiply the factors: ${round(1 + x / 100, 2)} × ${round(1 - y / 100, 2)} = ${round((1 + x / 100) * (1 - y / 100), 4)}, which is ${c === 'No change' ? 'no change' : c}. Percentages don't simply add because the second one acts on a new base.` };
    }
    case 'share': {
      const [num, den] = pick(rng, [[1, 8], [3, 8], [5, 8], [7, 8], [1, 6], [5, 6], [2, 3], [3, 40], [7, 20], [9, 25], [11, 16]] as const);
      const k = int(rng, 3, 25);
      const p = (num / den) * 100;
      return { id, topic: 'Fractions to %',
        prompt: `${num * k} of ${den * k} students passed. What percentage is that?`,
        ...numOptions(rng, p, [p + 5, p - 5, 100 - p, p * 0.9], (x) => pct(x, 1)),
        explain: `${num * k}/${den * k} simplifies to ${num}/${den} = ${fmt(p, 2)}%. Knowing eighths (12.5%) and sixths (16.7%) saves calculator time.` };
    }
  }
}

// ------------------------------------------------------------------ estimation
function sig2(n: number) {
  const m = 10 ** Math.max(0, Math.floor(Math.log10(Math.abs(n))) - 1);
  return Math.round(n / m) * m;
}
function estimate(rng: Rng): SkillItem {
  const kind = pick(rng, ['mul', 'div', 'pct', 'mix'] as const);
  let prompt = '', v = 0, how = '';
  if (kind === 'mul') {
    const a = int(rng, 112, 989), b = int(rng, 12, 98);
    v = a * b; prompt = `${a} × ${b}`;
    how = `${a} ≈ ${sig2(a)}, ${b} ≈ ${Math.round(b / 10) * 10 || b}; ${sig2(a)} × ${Math.round(b / 10) * 10 || b} = ${fmt(sig2(a) * (Math.round(b / 10) * 10 || b))}.`;
  } else if (kind === 'div') {
    const b = int(rng, 12, 89), a = b * int(rng, 21, 480) + int(rng, 0, b - 1);
    v = a / b; prompt = `${fmt(a)} ÷ ${b}`;
    how = `Round both: ${fmt(sig2(a))} ÷ ${Math.round(b / 10) * 10 || b} ≈ ${fmt(sig2(a) / (Math.round(b / 10) * 10 || b), 1)}.`;
  } else if (kind === 'pct') {
    const p = round(int(rng, 32, 489) / 10, 1), n = int(rng, 1200, 98000);
    v = (p * n) / 100; prompt = `${p}% of ${fmt(n)}`;
    how = `${Math.round(p)}% of ${fmt(sig2(n))} ≈ ${fmt((Math.round(p) * sig2(n)) / 100)}.`;
  } else {
    const a = int(rng, 21, 99) / 10, b = int(rng, 210, 990), c = int(rng, 3, 19);
    v = (a * b) / c; prompt = `${a} × ${b} ÷ ${c}`;
    how = `${Math.round(a)} × ${sig2(b)} = ${fmt(Math.round(a) * sig2(b))}, ÷ ${c} ≈ ${fmt((Math.round(a) * sig2(b)) / c, 1)}.`;
  }
  const show = (x: number) => fmt(sig2(x), 2);
  const factors = shuffle(rng, [10, 0.1, 2, 0.5, 3, 1 / 3]);
  return { id: nid('es'), topic: 'Estimating', prompt: `Which is closest to ${prompt}?`,
    ...numOptions(rng, v, factors.map((f) => v * f), show),
    explain: `${how} The exact answer is ${fmt(v, 2)}. Options this far apart only need one significant figure.` };
}

// ------------------------------------------------------------------ data tables
const THEMES = [
  { caption: 'Patients seen at four clinics', rowLabel: 'Clinic', rows: ['Northside', 'Harbour', 'Riverside', 'Hilltop'], cols: ['2023', '2024', '2025'], lo: 120, hi: 900, unit: 'patients' },
  { caption: 'Vaccine doses given by region (thousands)', rowLabel: 'Region', rows: ['North', 'South', 'East', 'West'], cols: ['Jan', 'Feb', 'Mar', 'Apr'], lo: 12, hi: 95, unit: 'thousand doses' },
  { caption: 'Students enrolled by course', rowLabel: 'Course', rows: ['Biology', 'Chemistry', 'Physics', 'Psychology'], cols: ['Year 1', 'Year 2', 'Year 3'], lo: 40, hi: 360, unit: 'students' },
  { caption: 'Library loans by branch', rowLabel: 'Branch', rows: ['Central', 'Eastgate', 'Parkview', 'Westfield'], cols: ['Q1', 'Q2', 'Q3', 'Q4'], lo: 300, hi: 2400, unit: 'loans' },
  { caption: 'Hospital admissions by ward', rowLabel: 'Ward', rows: ['Cardiology', 'Orthopaedics', 'Paediatrics', 'Respiratory'], cols: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], lo: 8, hi: 64, unit: 'admissions' },
];

function tableItem(rng: Rng): SkillItem {
  const th = pick(rng, THEMES);
  const vals = th.rows.map(() => th.cols.map(() => int(rng, th.lo, th.hi)));
  const table: TableData = { caption: th.caption, columns: [th.rowLabel, ...th.cols], rows: th.rows.map((r, i) => [r, ...vals[i].map((v) => v.toLocaleString('en-GB'))]) };
  const id = nid('tb');
  const last = th.cols.length - 1;
  const kind = pick(rng, ['rowTotal', 'share', 'change', 'maxRise', 'colMean', 'ratio'] as const);
  const r = int(rng, 0, th.rows.length - 1);
  const c = int(rng, 0, last);
  const colTotal = (j: number) => vals.reduce((s, row) => s + row[j], 0);

  if (kind === 'rowTotal') {
    const t = vals[r].reduce((s, x) => s + x, 0);
    return { id, table, topic: 'Totals', prompt: `What is the total for ${th.rows[r]} across all ${th.cols.length} columns?`,
      ...numOptions(rng, t, [t + vals[r][0], t - vals[r][last], colTotal(c), t + 10 * int(rng, 2, 9)], (x) => fmt(x)),
      explain: `${vals[r].join(' + ')} = ${fmt(t)}.` };
  }
  if (kind === 'share') {
    const tot = colTotal(c), p = (vals[r][c] / tot) * 100;
    return { id, table, topic: '% share', prompt: `For ${th.cols[c]}, what percentage of the total did ${th.rows[r]} account for, to the nearest whole number?`,
      ...numOptions(rng, Math.round(p), [Math.round((vals[r][c] / vals.reduce((s, row) => s + row.reduce((a, b) => a + b, 0), 0)) * 100), Math.round(p) + 4, Math.round(p) - 4, Math.round(100 / th.rows.length)], (x) => `${Math.round(x)}%`),
      explain: `Column total = ${fmt(tot)}. ${vals[r][c]} ÷ ${fmt(tot)} × 100 = ${fmt(p, 1)}%, so ${Math.round(p)}%.` };
  }
  if (kind === 'change') {
    const a = vals[r][0], b = vals[r][last], p = ((b - a) / a) * 100;
    const show = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(x))}%`;
    const c0 = show(p);
    const ds = [((b - a) / b) * 100, -p, p + 6, p - 6, p + 12].map(show).filter((s, i, arr) => s !== c0 && arr.indexOf(s) === i);
    return { id, table, topic: '% change', prompt: `What is the percentage change for ${th.rows[r]} from ${th.cols[0]} to ${th.cols[last]}, to the nearest whole number?`,
      ...withKey(rng, c0, ds),
      explain: `(${b} − ${a}) ÷ ${a} × 100 = ${fmt(p, 1).replace('-', '−')}%, so ${c0}. Always divide by the earlier value.` };
  }
  if (kind === 'maxRise') {
    const rises = vals.map((row) => row[last] - row[0]);
    const best = Math.max(...rises);
    if (rises.filter((x) => x === best).length === 1) {
      const i = rises.indexOf(best);
      return { id, table, topic: 'Comparing', prompt: `Which ${th.rowLabel.toLowerCase()} had the largest increase from ${th.cols[0]} to ${th.cols[last]}?`,
        options: th.rows.slice(), answerIndex: i,
        explain: `Changes: ${th.rows.map((n, k) => `${n} ${rises[k] >= 0 ? '+' : ''}${rises[k]}`).join(', ')}. ${th.rows[i]} rose most (${best >= 0 ? '+' : ''}${best}). Compare differences, not the final values.` };
    }
  }
  if (kind === 'ratio') {
    const r2 = (r + 1 + int(rng, 0, th.rows.length - 2)) % th.rows.length;
    const v = vals[r][c] / vals[r2][c];
    return { id, table, topic: 'Ratios', prompt: `For ${th.cols[c]}, ${th.rows[r]}'s figure is how many times ${th.rows[r2]}'s, to 2 decimal places?`,
      ...numOptions(rng, round(v, 2), [1 / v, v + 0.25, v - 0.25, v * 1.5], (x) => fmt(x, 2)),
      explain: `${vals[r][c]} ÷ ${vals[r2][c]} = ${fmt(v, 3)} ≈ ${fmt(v, 2)}. Put the "how many times" thing on top.` };
  }
  const tot = colTotal(c), m = tot / th.rows.length;
  return { id, table, topic: 'Averages', prompt: `What is the mean for ${th.cols[c]}, to 1 decimal place?`,
    ...numOptions(rng, round(m, 1), [tot / (th.rows.length - 1), tot / th.cols.length, m + 7.5, m - 7.5], (x) => fmt(x, 1)),
    explain: `Total ${fmt(tot)} ÷ ${th.rows.length} = ${fmt(m, 2)}, so ${fmt(m, 1)}.` };
}

// --------------------------------------------------------- rates, units, money
function rates(rng: Rng): SkillItem {
  const kind = pick(rng, ['speed', 'time', 'ms', 'dose', 'fx', 'unitPrice', 'drip'] as const);
  const id = nid('rt');
  switch (kind) {
    case 'speed': {
      const v = int(rng, 2, 7) * 15, t = pick(rng, [12, 20, 24, 36, 40, 48]);
      const d = (v * t) / 60;
      return { id, topic: 'Speed', prompt: `A car travels ${fmt(d, 2)} km in ${t} minutes. What is its average speed?`,
        ...numOptions(rng, v, [d / t, (d * t) / 60, d / (t / 100), v * 0.6], (x) => `${fmt(x, 2)} km/h`),
        explain: `Convert minutes to hours: ${t} min = ${fmt(t / 60, 3)} h. ${fmt(d, 2)} ÷ ${fmt(t / 60, 3)} = ${v} km/h. Shortcut: × 60 ÷ ${t}.` };
    }
    case 'time': {
      const v = pick(rng, [40, 48, 50, 60, 72, 80, 90, 96, 100]), d = int(rng, 4, 40) * (v / 4);
      const mins = (d / v) * 60;
      const show = (m: number) => `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`;
      return { id, topic: 'Time', prompt: `How long does a ${fmt(d)} km journey take at an average of ${v} km/h?`,
        ...numOptions(rng, mins, [(d / v) * 100, mins + 30, mins - 15, (v / d) * 60 * 10], show),
        explain: `Time = distance ÷ speed = ${fmt(d)} ÷ ${v} = ${fmt(d / v, 3)} h. The decimal part × 60 gives minutes: ${show(mins)}. Don't read 1.5 h as 1 h 50 min.` };
    }
    case 'ms': {
      const kmh = int(rng, 2, 9) * 18;
      const ms = kmh / 3.6;
      return { id, topic: 'Units', prompt: `An ambulance travels at ${kmh} km/h. What is this in metres per second?`,
        ...numOptions(rng, ms, [kmh * 3.6, kmh / 60, (kmh * 1000) / 60, ms * 10], (x) => `${fmt(x, 1)} m/s`),
        explain: `× 1000 for metres, ÷ 3600 for seconds: net ÷ 3.6. ${kmh} ÷ 3.6 = ${fmt(ms, 1)} m/s.` };
    }
    case 'dose': {
      const perKg = pick(rng, [5, 7.5, 10, 12.5, 15, 20]), kg = int(rng, 8, 40) * 2, n = pick(rng, [2, 3, 4]);
      const day = perKg * kg, each = day / n;
      return { id, topic: 'Dosage', prompt: `A child weighing ${kg} kg needs ${perKg} mg/kg per day, split into ${n} equal doses. How much is each dose?`,
        ...numOptions(rng, each, [day, perKg * n, each / 2, (perKg * kg) / (n + 1)], (x) => `${fmt(x, 2)} mg`),
        explain: `Daily dose = ${perKg} × ${kg} = ${fmt(day)} mg; ÷ ${n} = ${fmt(each, 2)} mg per dose.` };
    }
    case 'fx': {
      const rate = pick(rng, [0.55, 0.6, 0.62, 0.75, 0.8, 0.92, 1.08, 1.25, 1.6]), amt = int(rng, 4, 60) * 25, fee = pick(rng, [0, 2, 3]);
      const got = amt * rate * (1 - fee / 100);
      return { id, topic: 'Exchange rates',
        prompt: `1 dollar buys ${rate} euros${fee ? `, and the bureau takes a ${fee}% fee on the euros` : ''}. How many euros do you get for $${fmt(amt)}?`,
        ...numOptions(rng, got, [amt / rate, amt * rate, amt * rate * (1 - fee / 10), got + 20], (x) => `€${fmt(x, 2)}`),
        explain: `${fmt(amt)} × ${rate} = ${fmt(amt * rate, 2)}${fee ? `, less ${fee}% = ${fmt(got, 2)}` : ''}. Sense-check the direction: if 1 dollar buys ${rate < 1 ? 'less than' : 'more than'} one euro, you should get ${rate < 1 ? 'fewer' : 'more'} euros than dollars.` };
    }
    case 'unitPrice': {
      const packs = shuffle(rng, [
        { g: 250, p: int(rng, 30, 60) / 10 },
        { g: 400, p: int(rng, 45, 95) / 10 },
        { g: 750, p: int(rng, 90, 170) / 10 },
        { g: 1000, p: int(rng, 120, 230) / 10 },
      ]);
      const per = packs.map((k) => (k.p / k.g) * 100);
      const best = Math.min(...per);
      if (per.filter((x) => Math.abs(x - best) < 0.05).length > 1) return rates(rng);
      const opts = packs.map((k) => `${k.g} g for ${money(k.p)}`);
      const i = per.indexOf(best);
      return { id, topic: 'Best value', prompt: 'Which pack of oats is the best value?', options: opts, answerIndex: i,
        explain: `Price per 100 g: ${packs.map((k, j) => `${k.g} g ${money(per[j])}`).join(', ')}. ${opts[i]} is cheapest per 100 g.` };
    }
    case 'drip': {
      const ml = pick(rng, [500, 750, 1000, 1500]), h = pick(rng, [4, 5, 6, 8, 10, 12]);
      const rate = ml / h;
      return { id, topic: 'Rates', prompt: `A ${ml} mL infusion runs over ${h} hours. What is the rate?`,
        ...numOptions(rng, rate, [ml / (h * 60), h / ml * 1000, rate * 2, rate + 25], (x) => `${fmt(x, 1)} mL/h`),
        explain: `${ml} ÷ ${h} = ${fmt(rate, 1)} mL per hour.` };
    }
  }
}

// ---------------------------------------------------- calculator multi-step
function calcItem(rng: Rng): SkillItem {
  const kind = pick(rng, ['compound', 'weighted', 'tax', 'cyl', 'split'] as const);
  const id = nid('cl');
  switch (kind) {
    case 'compound': {
      const p = int(rng, 20, 90) * 100, r = pick(rng, [2.5, 3, 3.5, 4, 4.5, 5, 6]), n = int(rng, 2, 3);
      const v = p * (1 + r / 100) ** n;
      return { id, topic: 'Compound growth', unit: '$, to 2 dp', answerValue: round(v, 2), tolerance: 0.011,
        prompt: `$${fmt(p)} is invested at ${r}% interest a year, compounded yearly. What is it worth after ${n} years?`,
        explain: `Multiply by ${1 + r / 100} ${n} times: ${fmt(p)} × ${1 + r / 100}${n === 3 ? ` × ${1 + r / 100}` : ''} × ${1 + r / 100} = ${money(v)}.` };
    }
    case 'weighted': {
      const w = shuffle(rng, [20, 30, 50]), s = [int(rng, 48, 95), int(rng, 48, 95), int(rng, 48, 95)];
      const v = (s[0] * w[0] + s[1] * w[1] + s[2] * w[2]) / 100;
      return { id, topic: 'Weighted mean', unit: '%, to 1 dp', answerValue: round(v, 1), tolerance: 0.051,
        prompt: `A course grade is coursework ${w[0]}%, practical ${w[1]}% and exam ${w[2]}%. A student scores ${s[0]}, ${s[1]} and ${s[2]}. What is their final grade?`,
        explain: `${s[0]} × 0.${w[0]} + ${s[1]} × 0.${w[1]} + ${s[2]} × 0.${w[2]} = ${fmt(v, 2)}. Use memory (M+) for each product, then MR.` };
    }
    case 'tax': {
      const price = int(rng, 1999, 48999) / 100, qty = int(rng, 3, 12), disc = pick(rng, [5, 10, 12, 15, 20]), tax = pick(rng, [10, 15, 20]);
      const v = price * qty * (1 - disc / 100) * (1 + tax / 100);
      return { id, topic: 'Multi-step %', unit: '$, to 2 dp', answerValue: round(v, 2), tolerance: 0.011,
        prompt: `A clinic orders ${qty} items at ${money(price)} each. It gets a ${disc}% bulk discount, then ${tax}% tax is added. What is the final bill?`,
        explain: `${money(price)} × ${qty} = ${money(price * qty)}; × ${round(1 - disc / 100, 2)} = ${money(price * qty * (1 - disc / 100))}; × ${round(1 + tax / 100, 2)} = ${money(v)}.` };
    }
    case 'cyl': {
      const r = int(rng, 3, 12), h = int(rng, 5, 30);
      const v = 3.14 * r * r * h;
      return { id, topic: 'Volume', unit: 'cm³, to 1 dp', answerValue: round(v, 1), tolerance: 0.051,
        prompt: `A cylindrical tank has radius ${r} cm and height ${h} cm. Using π = 3.14, what is its volume? (V = πr²h)`,
        explain: `3.14 × ${r} × ${r} × ${h} = ${fmt(v, 2)} cm³.` };
    }
    case 'split': {
      const bill = int(rng, 8000, 39000) / 100, people = int(rng, 3, 9), tip = pick(rng, [10, 12.5, 15]);
      const v = (bill * (1 + tip / 100)) / people;
      return { id, topic: 'Multi-step', unit: '$, to 2 dp', answerValue: round(v, 2), tolerance: 0.011,
        prompt: `A ${money(bill)} bill has a ${tip}% tip added and is split equally between ${people} people. How much does each pay?`,
        explain: `${money(bill)} × ${1 + tip / 100} = ${money(bill * (1 + tip / 100))}; ÷ ${people} = ${money(v)}.` };
    }
  }
}

export const QUANT_DRILLS: DrillDef[] = [
  { id: 'mental', title: 'Mental maths', blurb: 'Adding, subtracting, times tables, ×11 and ×25, fractions of amounts. Type the answer.', targetSec: 6, forTest: 'QR · DM', answer: 'number', make: mental },
  { id: 'percent', title: 'Percentages and ratios', blurb: '% of, % change, reverse %, successive changes and ratio splits, with the usual traps as options.', targetSec: 20, forTest: 'QR', answer: 'choice', make: percent },
  { id: 'estimate', title: 'Estimation', blurb: 'Pick the closest answer without a calculator. Builds the habit of rounding before you key in.', targetSec: 8, forTest: 'QR', answer: 'choice', make: estimate },
  { id: 'tables', title: 'Data tables', blurb: 'Read a table fast: totals, shares, % change, ratios and means.', targetSec: 30, forTest: 'QR · DM', answer: 'choice', sprintSec: 120, make: tableItem },
  { id: 'rates', title: 'Rates, units and money', blurb: 'Speed, time, unit conversions, doses, exchange rates and best value.', targetSec: 25, forTest: 'QR', answer: 'choice', make: rates },
  { id: 'calc', title: 'Calculator sprint', blurb: 'Multi-step sums on the on-screen calculator. Type your answer to the stated accuracy.', targetSec: 40, forTest: 'QR', answer: 'number', calculator: true, sprintSec: 120, make: calcItem },
];
