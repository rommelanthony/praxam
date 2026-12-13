// Free-plan MMI stations: a fixed set of FREE_MMI_STATIONS per edition, one core
// station (with an answer guide where possible) from each of the first domains.
// Fixed so free students can come back to the same stations and retry them.
import { FREE_MMI_STATIONS } from '@/lib/billing/limits';
import type { Bank, Station } from './content';

export function freeStations(bank: Bank): Station[] {
  const out: Station[] = [];
  for (const d of bank.domains) {
    if (out.length >= FREE_MMI_STATIONS) break;
    const core = bank.stations.filter((s) => s.style === 'core' && s.domain === d);
    const pick = core.find((s) => s.guide) ?? core[0];
    if (pick) out.push(pick);
  }
  // Banks with fewer domains: top up with any guided stations.
  for (const s of bank.stations) {
    if (out.length >= FREE_MMI_STATIONS) break;
    if (!out.includes(s)) out.push(s);
  }
  return out;
}

export const freeStationIds = (bank: Bank) => new Set(freeStations(bank).map((s) => s.id));
