// Delivery stats computed from an answer's transcript. No AI, no cost.
// Used on MMI results and in the opening-sprint drill.

export type DeliveryStats = {
  words: number;
  wpm: number | null;
  timeUsedPct: number;
  fillers: Array<{ word: string; count: number }>;
  fillerTotal: number;
  fillersPerMin: number | null;
  absolutes: Array<{ word: string; count: number }>;
  tips: string[];
};

// Multi-word fillers first so "you know" isn't counted twice.
const FILLERS = ['you know', 'sort of', 'kind of', 'i mean', 'um', 'umm', 'uh', 'uhh', 'erm', 'er', 'ah', 'like', 'basically', 'literally'];
const ABSOLUTES = ['always', 'never', 'obviously', 'clearly', 'everyone', 'no one', 'nobody', 'definitely', 'should just'];

function countPhrase(text: string, phrase: string): number {
  const re = new RegExp(`(?<![a-z'])${phrase.replace(/ /g, '\\s+')}(?![a-z'])`, 'g');
  return (text.match(re) || []).length;
}

/**
 * "like" is only a filler when it isn't doing grammatical work. We count it
 * only when followed by a comma or another filler, or preceded by a comma:
 * conservative, so we under-count rather than nag.
 */
function countFillerLike(text: string): number {
  return (text.match(/(?:,\s*like\b|\blike\s*,|\blike\s+(?:um|uh|erm)\b)/g) || []).length;
}

export function deliveryStats(transcript: string, durationS: number, allowedS: number, spoken: boolean): DeliveryStats {
  const text = ` ${(transcript || '').toLowerCase()} `;
  const words = (transcript || '').trim().split(/\s+/).filter(Boolean).length;
  const minutes = durationS > 0 ? durationS / 60 : 0;

  let rest = text;
  const fillers: Array<{ word: string; count: number }> = [];
  for (const f of FILLERS) {
    const n = f === 'like' ? countFillerLike(rest) : countPhrase(rest, f);
    if (n) fillers.push({ word: f, count: n });
    if (f.includes(' ')) rest = rest.replace(new RegExp(`\\b${f.replace(/ /g, '\\s+')}\\b`, 'g'), ' ');
  }
  fillers.sort((a, b) => b.count - a.count);
  const fillerTotal = fillers.reduce((s, f) => s + f.count, 0);

  const absolutes = ABSOLUTES.map((w) => ({ word: w, count: countPhrase(text, w) })).filter((a) => a.count > 0);

  const wpm = spoken && minutes >= 0.25 ? Math.round(words / minutes) : null;
  const fillersPerMin = spoken && minutes >= 0.25 ? Math.round((fillerTotal / minutes) * 10) / 10 : null;
  const timeUsedPct = allowedS > 0 ? Math.min(100, Math.round((durationS / allowedS) * 100)) : 0;

  const tips: string[] = [];
  if (wpm !== null && wpm < 110) tips.push('Your pace was slow. Aim for about 125–160 words a minute; a clear plan before you start makes it easier to keep moving.');
  if (wpm !== null && wpm > 175) tips.push('Your pace was fast. Slow down at your signposts ("First…", "On the other hand…") so the assessor can follow.');
  if (fillersPerMin !== null && fillersPerMin >= 4) tips.push(`About ${fillersPerMin} fillers a minute. A short silent pause sounds more confident than "um" or "like".`);
  if (timeUsedPct < 75 && allowedS >= 60) tips.push('You finished well before time. Use the extra time for the other side of the argument, a safeguard, or a reflection.');
  if (absolutes.reduce((s, a) => s + a.count, 0) >= 3) tips.push('Several absolute words ("always", "never", "obviously"). Hedge where the evidence is mixed; it shows balance.');
  if (!tips.length && words > 0) tips.push('Good control of pace and fillers. Keep it up.');

  return { words, wpm, timeUsedPct, fillers, fillerTotal, fillersPerMin, absolutes, tips };
}
