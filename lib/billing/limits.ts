// Free-plan limits. Must match FREE_TIER on the pricing page (lib/site/pricing.ts).
export const FREE_UCAT_PER_DAY = 25; // UCAT practice questions, rolling 24 hours, all subtests
export const FREE_SKILL_ROUNDS_PER_DAY = 3; // QR + VR skill-trainer rounds, rolling 24 hours
export const FREE_MMI_STATIONS = 5; // fixed set per edition, with answer guides
export const FREE_CASPER_SETS = 1; // one completed full or half Casper-style test

/** Pass that unlocks each area, for upgrade prompts. */
export const UPGRADE_LABEL = {
  ucat: 'UCAT Pass',
  interview: 'Interview Pass',
  any: 'any pass',
} as const;
