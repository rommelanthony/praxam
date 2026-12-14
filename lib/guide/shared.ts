// Regions, application portals, admissions tests and grade equivalents shared by
// the Medicine Entry Guide and the Application Planner.
// When you update a figure, update its lastChecked date too.
import type { Portal, PortalId, Region, TestInfo } from './types';

export const LAST_REVIEWED = '2026-12-14';

export const COUNTRIES = [
  { code: 'AU', name: 'Australia' },
  { code: 'NZ', name: 'New Zealand' },
  { code: 'UK', name: 'United Kingdom' },
] as const;

export const REGIONS: Region[] = [
  { code: 'NSW', name: 'New South Wales', country: 'AU' },
  { code: 'ACT', name: 'Australian Capital Territory', country: 'AU' },
  { code: 'VIC', name: 'Victoria', country: 'AU' },
  { code: 'QLD', name: 'Queensland', country: 'AU' },
  { code: 'SA', name: 'South Australia', country: 'AU' },
  { code: 'WA', name: 'Western Australia', country: 'AU' },
  { code: 'TAS', name: 'Tasmania', country: 'AU' },
  { code: 'NT', name: 'Northern Territory', country: 'AU' },
  { code: 'AKL', name: 'Auckland', country: 'NZ' },
  { code: 'WKO', name: 'Waikato', country: 'NZ' },
  { code: 'OTA', name: 'Otago', country: 'NZ' },
  { code: 'LDN', name: 'London', country: 'UK' },
  { code: 'SEE', name: 'South East and East of England', country: 'UK' },
  { code: 'SWE', name: 'South West England', country: 'UK' },
  { code: 'MID', name: 'Midlands', country: 'UK' },
  { code: 'NTH', name: 'North of England', country: 'UK' },
  { code: 'SCO', name: 'Scotland', country: 'UK' },
  { code: 'WAL', name: 'Wales', country: 'UK' },
  { code: 'NIR', name: 'Northern Ireland', country: 'UK' },
];

export const PORTALS: Record<PortalId, Portal> = {
  uac: { id: 'uac', name: 'UAC (NSW & ACT)', url: 'https://www.uac.edu.au', what: 'Undergraduate applications for NSW and ACT universities, including medicine preferences.' },
  vtac: { id: 'vtac', name: 'VTAC (Victoria)', url: 'https://vtac.edu.au', what: 'Undergraduate applications for Victorian universities.' },
  qtac: { id: 'qtac', name: 'QTAC (Queensland)', url: 'https://www.qtac.edu.au', what: 'Undergraduate applications for Queensland universities.' },
  satac: { id: 'satac', name: 'SATAC (SA & NT)', url: 'https://satac.edu.au', what: 'Undergraduate applications for South Australian and NT universities.' },
  tisc: { id: 'tisc', name: 'TISC (WA)', url: 'https://www.tisc.edu.au', what: 'Undergraduate applications for Western Australian universities.' },
  gemsas: { id: 'gemsas', name: 'GEMSAS', url: 'https://gemsas.edu.au', what: 'One application for most graduate-entry medical schools in Australia.' },
  utas: { id: 'utas', name: 'UTAS online application', url: 'https://www.utas.edu.au/study/apply', what: 'Apply directly to the University of Tasmania.' },
  bond: { id: 'bond', name: 'Bond University application', url: 'https://bond.edu.au/medical-program-entry-requirements', what: 'Apply directly to Bond University.' },
  jcu: { id: 'jcu', name: 'JCU Portal', url: 'https://www.jcu.edu.au/applying-to-jcu/domestic/undergraduate-applications/medicine-dentistry-and-veterinary-science', what: 'JCU medicine application, in addition to QTAC.' },
  jmp: { id: 'jmp', name: 'JMP direct application', url: 'https://www.newcastle.edu.au/joint-medical-program', what: 'Separate Joint Medical Program application, in addition to UAC.' },
  unsw: { id: 'unsw', name: 'UNSW Medicine Application', url: 'https://med.unsw.edu.au/study-us/undergraduate/bachelor-degrees/bachelor-medical-studiesdoctor-medicine/how-apply', what: 'Completed through your UAC preference.' },
  sydney: { id: 'sydney', name: 'Sydney Student Portal (MD)', url: 'https://www.sydney.edu.au/courses/courses/pc/doctor-of-medicine0.html', what: 'Direct MD application, after a UAC Qualifications Assessment Service statement.' },
  melbourne: { id: 'melbourne', name: 'Melbourne Course Application Portal', url: 'https://study.unimelb.edu.au/find/courses/graduate/doctor-of-medicine/how-to-apply/', what: 'Used for Melbourne MD special pathways (rural, Indigenous, guaranteed entry).' },
  otago: { id: 'otago', name: 'Otago eVision', url: 'https://www.otago.ac.nz/healthsciences/students/professional/medicine', what: 'Apply to enrol at Otago and for MB ChB selection.' },
  auckland: { id: 'auckland', name: 'Auckland application', url: 'https://www.auckland.ac.nz/en/fmhs/study-with-us/application-and-admission/important-dates.html', what: 'Apply to the University of Auckland for first year and for MBChB.' },
  waikato: { id: 'waikato', name: 'Waikato application', url: 'https://www.waikato.ac.nz/about/faculties-schools/health/nzgsm/admission/', what: 'Apply directly to Waikato for the Doctor of Medicine.' },
  'monash-grad': { id: 'monash-grad', name: 'Monash graduate entry', url: 'https://www.monash.edu/medicine/medical-school/graduate-entry/domestic/entry-requirements', what: 'Monash graduate-entry application (see Monash for the route).' },
  flinders: { id: 'flinders', name: 'Flinders direct', url: 'https://www.flinders.edu.au/study/medicine/medical-pathways', what: 'Some Flinders pathways apply directly to the university.' },
  ucas: { id: 'ucas', name: 'UCAS (UK)', url: 'https://www.ucas.com', what: 'All UK medicine applications. Up to 4 medicine choices (plus 1 other course), one personal statement, a reference and predicted grades. Deadline 15 October.' },
  buckingham: { id: 'buckingham', name: 'Buckingham direct', url: 'https://www.buckingham.ac.uk/courses/undergraduate/mb-chb-medicine-4.5-year-degree', what: 'Buckingham (private, January start) also takes direct applications outside UCAS.' },
};

const UCAT_SRC = [
  { label: 'UCAT ANZ: dates and fees', url: 'https://ucat.edu.au/about-ucat/ucat-anz-test-cycle' },
  { label: 'UCAT ANZ: universities', url: 'https://www.ucat.edu.au/ucat-anz/universities/' },
];

export const TESTS: Record<TestInfo['id'], TestInfo> = {
  ucat: {
    id: 'ucat',
    name: 'UCAT ANZ',
    what: 'A 2-hour computer-based test: Verbal Reasoning, Decision Making, Quantitative Reasoning and Situational Judgement. Most AU undergraduate and provisional medicine programs use it.',
    fees: [
      'A$335 standard (Australia and NZ test takers)',
      'A$240 concession (Australia only, apply by mid May)',
      'A$405 outside Australia/NZ',
      'Late booking adds A$85, final late booking adds A$185',
    ],
    cycle: 2026,
    keyDates: [
      { id: 'ucat-concession', label: 'UCAT ANZ concession scheme closes', month: 5, day: 11, yearOffset: 0, kind: 'test' },
      { id: 'ucat-open', label: 'UCAT ANZ bookings open', month: 3, day: 3, yearOffset: 0, kind: 'test' },
      { id: 'ucat-close', label: 'UCAT ANZ booking deadline (no late fee)', month: 5, day: 15, yearOffset: 0, kind: 'test' },
      { id: 'ucat-late', label: 'UCAT ANZ final late booking deadline', month: 6, day: 5, yearOffset: 0, kind: 'test' },
      { id: 'ucat-window', label: 'UCAT ANZ testing window (1 July to 5 August)', month: 7, day: 1, yearOffset: 0, kind: 'test' },
      { id: 'ucat-results', label: 'UCAT ANZ results sent to universities', month: 9, yearOffset: 0, kind: 'test', approx: true },
    ],
    validity: 'Only valid for the year you sit it. You must sit it again if you reapply.',
    url: 'https://www.ucat.edu.au',
    sources: UCAT_SRC,
    lastChecked: '2026-12-13',
    track: 'ucat',
  },
  gamsat: {
    id: 'gamsat',
    name: 'GAMSAT',
    what: 'The graduate-entry medicine test, run by ACER in March and September. Most Australian graduate MD programs and Waikato (NZ) use it.',
    fees: ['A$582 registration (Australia)', 'Changes after registration closes cost A$117'],
    cycle: 2027,
    keyDates: [
      { id: 'gamsat-sep', label: 'GAMSAT September sitting (one year before you apply)', month: 9, yearOffset: -1, kind: 'test', approx: true },
      { id: 'gamsat-reg', label: 'GAMSAT March registrations close', month: 1, day: 25, yearOffset: 0, kind: 'test' },
      { id: 'gamsat-mar', label: 'GAMSAT March sitting', month: 3, yearOffset: 0, kind: 'test', approx: true },
    ],
    validity: 'Results are valid for up to four years for GEMSAS schools. Check each school.',
    url: 'https://gamsat.acer.org',
    sources: [
      { label: 'ACER GAMSAT registration', url: 'https://gamsat.acer.org/registration' },
      { label: 'GEMSAS: how to apply', url: 'https://gemsas.edu.au/applying' },
    ],
    lastChecked: '2026-12-13',
  },
  'ucat-uk': {
    id: 'ucat-uk',
    name: 'UCAT (UK)',
    what: 'The UK version of UCAT: Verbal Reasoning, Decision Making, Quantitative Reasoning and Situational Judgement, sat in summer before you apply. Used by most UK medical schools. Same test as UCAT ANZ, different dates and fees.',
    fees: ['£70 in the UK', '£115 outside the UK', 'Bursary (fee waived) for eligible UK students, apply by late September'],
    cycle: 2026,
    keyDates: [
      { id: 'ucatuk-reg', label: 'UCAT (UK) registration opens', month: 5, day: 20, yearOffset: 0, kind: 'test' },
      { id: 'ucatuk-book', label: 'UCAT (UK) booking opens', month: 6, day: 23, yearOffset: 0, kind: 'test' },
      { id: 'ucatuk-start', label: 'UCAT (UK) testing starts (runs to late September)', month: 7, day: 13, yearOffset: 0, kind: 'test' },
      { id: 'ucatuk-access', label: 'UCAT (UK) access arrangements deadline', month: 9, day: 10, yearOffset: 0, kind: 'test' },
      { id: 'ucatuk-close', label: 'UCAT (UK) booking deadline', month: 9, day: 16, yearOffset: 0, kind: 'test' },
      { id: 'ucatuk-last', label: 'UCAT (UK) last test day and bursary deadline', month: 9, day: 24, yearOffset: 0, kind: 'test' },
    ],
    validity: 'Only valid for the year you sit it.',
    url: 'https://www.ucat.ac.uk',
    sources: [
      { label: 'UCAT: test cycle dates', url: 'https://www.ucat.ac.uk/about-ucat/ucat-test-cycle/' },
      { label: 'UCAT FAQs (fees)', url: 'https://www.ucat.ac.uk/FAQs' },
    ],
    lastChecked: '2026-12-13',
    track: 'ucat',
  },
  'gamsat-uk': {
    id: 'gamsat-uk',
    name: 'GAMSAT (UK)',
    what: 'The graduate-entry test, sat in March or September. Used by several UK graduate-entry courses (e.g. City St George\'s, Liverpool, Ulster, ScotGEM, Surrey) and by some for non-standard applicants.',
    fees: ['£303 registration (UK)'],
    cycle: 2027,
    keyDates: [
      { id: 'gamsatuk-reg', label: 'GAMSAT March registrations close (10am GMT)', month: 1, day: 25, yearOffset: 0, kind: 'test' },
      { id: 'gamsatuk-mar', label: 'GAMSAT March sitting', month: 3, yearOffset: 0, kind: 'test', approx: true },
      { id: 'gamsatuk-sepreg', label: 'GAMSAT September registrations open', month: 5, yearOffset: 0, kind: 'test', approx: true },
      { id: 'gamsatuk-sep', label: 'GAMSAT September sitting', month: 9, yearOffset: 0, kind: 'test', approx: true },
    ],
    validity: 'UK schools accept results from the last two years of sittings (e.g. 2026 and 2027 for 2028 entry). Check each school.',
    url: 'https://gamsat.acer.org/university-admission-uk',
    sources: [
      { label: 'ACER: GAMSAT for UK admission', url: 'https://gamsat.acer.org/university-admission-uk' },
      { label: 'ACER: registration and fees', url: 'https://gamsat.acer.org/registration' },
    ],
    lastChecked: '2026-12-13',
  },
  casper: {
    id: 'casper',
    name: 'Casper',
    what: 'An online situational judgement test by Acuity Insights: video and typed responses to scenarios. Used by Auckland (from 2028 entry), Curtin, Wollongong and Notre Dame.',
    fees: ['A base test fee plus a fee per program you send results to. See Acuity\'s Dates and Fees page for your program.'],
    cycle: 2026,
    keyDates: [],
    validity: 'Valid for the current admissions cycle only.',
    url: 'https://acuityinsights.app',
    sources: [{ label: 'Acuity: what Casper costs', url: 'https://intercom.help/acuityinsights/en/articles/9824080-how-much-does-it-cost-to-take-casper' }],
    lastChecked: '2026-12-13',
    track: 'casper',
  },
};

export const GEMSAS_DATES = {
  cycle: 2026,
  fee: 'A$275 application fee',
  keyDates: [
    { id: 'gemsas-open', label: 'GEMSAS applications open', month: 5, day: 1, yearOffset: 0, kind: 'apply' as const, approx: true },
    { id: 'gemsas-close', label: 'GEMSAS applications and fee close (5pm AEST)', month: 5, day: 29, yearOffset: 0, kind: 'apply' as const },
    { id: 'gemsas-interview', label: 'Graduate MD interviews (most schools)', month: 9, yearOffset: 0, kind: 'interview' as const, approx: true },
    { id: 'gemsas-offer', label: 'Graduate MD offers', month: 10, yearOffset: 0, kind: 'offer' as const, approx: true },
  ],
  source: { label: 'GEMSAS: how to apply', url: 'https://gemsas.edu.au/applying' },
};

/** UCAS: one application for every UK medical school. Cycle = year you apply (for entry next September). */
export const UCAS_MED = {
  cycle: 2026,
  fee: 'UCAS application fee £34.50 (2027 cycle)',
  keyDates: [
    { id: 'ucas-deadline', label: 'UCAS deadline for medicine (6pm UK time)', month: 10, day: 15, yearOffset: 0, kind: 'apply' as const },
    { id: 'ucas-interviews', label: 'Medicine interviews (most between November and March)', month: 12, yearOffset: 0, kind: 'interview' as const, approx: true },
    { id: 'ucas-offers', label: 'Most medicine offers made', month: 3, yearOffset: 1, kind: 'offer' as const, approx: true },
    { id: 'ucas-results', label: 'Exam results: offers confirmed', month: 8, yearOffset: 1, kind: 'offer' as const, approx: true },
    { id: 'ucas-start', label: 'Course starts', month: 9, yearOffset: 1, kind: 'start' as const, approx: true },
  ],
  sources: [
    { label: 'UCAS: 2027 medicine deadline', url: 'https://www.ucas.com/events/2027-entry-deadline-for-the-universities-of-oxford-and-cambridge-and-most-courses-in-medicine-475536' },
    { label: 'UCAS: 2027 application fee', url: 'https://www.ucas.com/faqs/what-is-the-application-fee-for-the-2027-cycle' },
  ],
};

export const UK_FEES = {
  england: 'Home (UK) fee £10,050 a year in 2027/28 (England maximum). NHS Bursary usually covers tuition from year 5 for eligible home students.',
  scotland: 'Scottish students: £1,820 a year, usually paid by SAAS. Rest of UK: £10,050 a year (2027/28).',
  wales: 'Home fee set by the Welsh Government (check the university\'s fees page).',
  ni: 'Home fee for Northern Ireland students set by the NI Executive; rest of UK students pay more (check the university\'s fees page).',
  intl: 'International fees are much higher, typically £45,000 to £60,000 a year.',
  sources: [
    { label: 'GOV.UK: tuition fee limits 2026/27 and 2027/28', url: 'https://www.gov.uk/government/publications/tuition-fees-and-student-support-2026-to-2027-academic-year/changes-to-tuition-fees-2026-to-2027-academic-year-and-2027-to-2028-academic-year' },
    { label: 'Edinburgh: medicine fees 2027/28', url: 'https://registryservices.ed.ac.uk/tuition-fees/find/undergraduate/2027-2028/medicine' },
  ],
};

export const MSC_SOURCE = { label: 'Medical Schools Council: course entry requirements (2027 entry)', url: 'https://www.medschools.ac.uk/for-students/applying-to-medical-school/entry-requirements/' };

// ---- Grade equivalents ------------------------------------------------------
// Rough guides only. Each university converts qualifications its own way.

/** IB Diploma (not sat in Australia) → combined rank, UAC table for offers from Aug 2026. */
export const IB_TABLE: { ib: number; rank: number }[] = [
  { ib: 45, rank: 99.95 }, { ib: 44, rank: 99.75 }, { ib: 43, rank: 99.35 },
  { ib: 42, rank: 98.65 }, { ib: 41, rank: 97.8 }, { ib: 40, rank: 96.85 },
  { ib: 39, rank: 95.8 }, { ib: 38, rank: 94.65 }, { ib: 37, rank: 93.6 },
  { ib: 36, rank: 92.25 },
];

/** UK GCE A-levels → ATAR equivalent, UWA table. */
export const ALEVEL_TABLE: { grades: string; atar: number }[] = [
  { grades: 'AAA', atar: 98 }, { grades: 'AAB', atar: 96 }, { grades: 'ABB', atar: 92 },
  { grades: 'BBB', atar: 90 }, { grades: 'BCC', atar: 85 }, { grades: 'CCC', atar: 80 },
];

export const EQUIV_SOURCES = [
  { label: 'UAC: IB applicants', url: 'https://uac.edu.au/future-applicants/admission-criteria/ib-applicants' },
  { label: 'UWA: GCE A-levels', url: 'https://www.uwa.edu.au/study/How-to-apply/International-and-overseas-qualifications/GCE-A-Levels' },
  { label: 'NZQA: NCEA and Australian universities', url: 'https://www2.nzqa.govt.nz/international/nz-quals-overseas/study-with-ncea/australia/' },
];

export function ibFor(atar: number): string {
  const hit = [...IB_TABLE].reverse().find((r) => r.rank >= atar);
  return hit ? `about ${hit.ib}+ IB` : 'IB 45';
}

export function alevelFor(atar: number): string {
  if (atar > 98) return 'above AAA (A* grades likely needed)';
  const hit = [...ALEVEL_TABLE].reverse().find((r) => r.atar >= atar);
  return hit ? `about ${hit.grades}` : 'about AAA';
}

export const NCEA_NOTE =
  'NZQA converts NCEA Level 3 to an ATAR each January from your best 90 Level 3 credits (max 24 per subject), weighted by difficulty. There is no fixed table; Excellence grades in external standards count most.';

export const CSP_MEDICINE_2027 = 'A$14,046 a year for a Commonwealth supported place (2027 student contribution, Band 3: Medicine)';
export const CSP_DENTAL_2027 = 'A$14,046 a year for a Commonwealth supported place (2027 student contribution, Band 3: Dental Studies, same as medicine)';
export const CSP_SOURCE = { label: '2027 student contribution (Newcastle schedule)', url: 'https://www.newcastle.edu.au/__data/assets/pdf_file/0011/1142102/2027-Commonwealth-Supported-Student-Contribution.pdf' };
