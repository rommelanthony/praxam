// Gift codes: 12 characters in three groups, e.g. ABCD-EFGH-JKMN. Pure, so it can be unit-tested.
import { randomInt } from 'node:crypto';

// No 0/O, 1/I/L, so codes survive being read aloud or copied by hand.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function newGiftCode(): string {
  const part = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
  return `${part()}-${part()}-${part()}`;
}

/** Upper-case, strip spaces, put the dashes back. Returns null if it can't be a code. */
export function normaliseGiftCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s.length !== 12 || [...s].some((c) => !ALPHABET.includes(c))) return null;
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}
