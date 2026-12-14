// Types for the free Pathway Planner (medicine and dentistry entry).
// Data lives in lib/guide/schools.ts and lib/guide/shared.ts. Every program
// carries its own sources and lastChecked date so it can be updated alone.

export type CountryCode = 'AU' | 'NZ' | 'UK';

/** Which degree a program leads to. Missing = medicine (older entries). */
export type Course = 'medicine' | 'dentistry' | 'oral-health';

/** undergrad: straight from school into a medical degree.
 *  provisional: from school into a bachelor's with a conditional / guaranteed MD place.
 *  graduate: needs a completed bachelor's degree first. */
export type EntryType = 'undergrad' | 'provisional' | 'graduate';

/** When the student actually applies, relative to their final year of school.
 *  school: during the final year of school (Y).
 *  first-year: after a first year at university (NZ model, Y+1).
 *  graduate: in the final year of a 3-year degree at the earliest (Y+3). */
export type Timing = 'school' | 'first-year' | 'graduate';

export type TestId = 'ucat' | 'gamsat' | 'casper' | 'ucat-uk' | 'gamsat-uk' | 'psychometric' | 'none';

export type PortalId =
  | 'uac' | 'vtac' | 'qtac' | 'satac' | 'tisc' | 'gemsas'
  | 'utas' | 'bond' | 'jcu' | 'jmp' | 'unsw' | 'sydney' | 'melbourne'
  | 'otago' | 'auckland' | 'waikato' | 'monash-grad' | 'flinders'
  | 'ucas' | 'buckingham';

export type DateKind = 'test' | 'apply' | 'docs' | 'interview' | 'offer' | 'start';

export type KeyDate = {
  id: string;
  label: string;
  /** Month 1–12 in the cycle the data was checked for. */
  month: number;
  /** Day of month, when the source gives an exact day. */
  day?: number;
  /** Years after the application year (0 = same year the student applies). */
  yearOffset: number;
  kind: DateKind;
  /** True when the source gave only "early/late month" or a typical date. */
  approx?: boolean;
};

export type Source = { label: string; url: string };

export type Pathway = {
  kind: 'rural' | 'indigenous' | 'equity' | 'other';
  name: string;
  detail: string;
};

export type Step = {
  label: string;
  detail?: string;
  /** Links to a KeyDate id on the same program (or a shared test date). */
  dateId?: string;
  /** Template id from lib/guide/templates.ts that helps with this step. */
  templateId?: string;
};

export type Program = {
  id: string;
  name: string;
  /** Defaults to medicine when left out. */
  course?: Course;
  entry: EntryType;
  timing: Timing;
  length: string;
  campus?: string;
  tests: TestId[];
  testNote?: string;
  interview: string;
  /** Minimum or guide ATAR / selection rank (school-leaver routes). */
  atar?: { min?: number; note: string; /** What offers actually look like, when the minimum is misleadingly low. */ typical?: string };
  /** Grade requirement for graduate / first-year routes, or IB/Highers detail (UK). */
  grades?: string;
  /** UK: typical A-level offer, e.g. "A*AA". */
  offer?: string;
  /** Who can apply, when not everyone: UK-only courses or international-only courses. */
  who?: 'uk' | 'international';
  prerequisites: string[];
  selection?: string;
  applyVia: PortalId[];
  applyNote?: string;
  /** The application cycle the dates below were checked for (year the student applies). */
  cycle: number;
  keyDates: KeyDate[];
  steps: Step[];
  costs: string[];
  places?: string;
  pathways: Pathway[];
  notes?: string[];
  sources: Source[];
  lastChecked: string;
};

export type School = {
  id: string;
  name: string;
  short: string;
  country: CountryCode;
  region: string;
  city: string;
  programs: Program[];
};

export type Region = { code: string; name: string; country: CountryCode };

export type Portal = { id: PortalId; name: string; url: string; what: string };

export type TestInfo = {
  id: Exclude<TestId, 'none' | 'psychometric'>;
  name: string;
  what: string;
  fees: string[];
  keyDates: KeyDate[];
  cycle: number;
  /** Years before the application year that a result may come from (0 = same year only). */
  validity: string;
  url: string;
  sources: Source[];
  lastChecked: string;
  /** PracXAM track id to point at. */
  track?: string;
};
