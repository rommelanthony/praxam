// Pathway Planner data: UK medical and dental schools (2027 entry, apply by 15 Oct 2026).
// Researched from the Medical Schools Council course pages (which take their
// data from each school) and the universities' own pages, checked 13 Dec 2026.
// Foundation and gateway years are listed as pathways, not separate programs.
// HOW TO UPDATE: edit the entry below, bump CHECKED, keep a source for every figure.
import type { Pathway, Program, School, TestId } from './types';
import { MSC_SOURCE, UCAS_MED, UK_FEES } from './shared';

const CHECKED = '2026-12-13';
type Nation = 'england' | 'scotland' | 'wales' | 'ni';

type Base = {
  id: string;
  /** e.g. "MBChB Medicine (A100)" */
  name: string;
  url: string;
  msc: string;
  nation: Nation;
  tests?: TestId[];
  testNote: string;
  interview: string;
  who?: 'uk' | 'international';
  length?: string;
  pathways?: Pathway[];
  notes?: string[];
  costs?: string[];
};

type SchoolLeaver = Base & {
  offer: string;
  subjects: string;
  gcse?: string;
  ib?: string;
  highers?: string;
  contextual?: string;
};

type Graduate = Base & { degree: string; other?: string };

const interviewPrep = { label: 'Prepare for the interview', detail: 'Practise timed stations out loud and build a bank of your own stories.' };

function costs(nation: Nation, who?: 'uk' | 'international', extra: string[] = []): string[] {
  const home = who === 'international' ? [] : [UK_FEES[nation]];
  return [...home, UK_FEES.intl, UCAS_MED.fee, ...extra];
}

function sources(short: string, url: string, msc: string) {
  return [{ label: `${short}: course page`, url }, { label: 'Medical Schools Council course entry (2027)', url: msc }, UCAS_MED.sources[0]];
}

/** Standard entry from school (A100 and similar). */
function a100(short: string, u: SchoolLeaver): Program {
  const pathways: Pathway[] = [...(u.pathways ?? [])];
  if (u.contextual) pathways.unshift({ kind: 'equity', name: 'Contextual (widening participation) offer', detail: u.contextual });
  return {
    id: u.id,
    name: u.name,
    entry: 'undergrad',
    timing: 'school',
    length: u.length ?? '5 years',
    tests: u.tests ?? ['ucat-uk'],
    testNote: u.testNote,
    interview: u.interview,
    offer: u.offer,
    grades: [u.ib && `IB ${u.ib}`, u.highers && `Scottish Highers ${u.highers}`].filter(Boolean).join('. ') || undefined,
    prerequisites: [u.subjects, ...(u.gcse ? [`GCSE: ${u.gcse}`] : [])],
    applyVia: ['ucas'],
    applyNote: 'Apply through UCAS. You can choose up to 4 medicine courses.',
    cycle: UCAS_MED.cycle,
    keyDates: UCAS_MED.keyDates,
    steps: [
      { label: 'Check your A-level subjects and GCSE grades meet the requirements' },
      { label: 'Write your UCAS personal statement', templateId: 'personal-statement' },
      { label: 'Ask your school for your reference and predicted grades early in Year 13' },
      { label: 'Submit your UCAS application with up to 4 medicine choices', dateId: 'ucas-deadline' },
      interviewPrep,
      { label: 'Reply to your offers in UCAS by your reply date' },
    ],
    costs: u.costs ?? costs(u.nation, u.who),
    pathways,
    notes: u.notes,
    who: u.who,
    sources: sources(short, u.url, u.msc),
    lastChecked: CHECKED,
  };
}

/** Graduate entry (A101 and similar): needs a degree, usually 4 years. */
function gem(short: string, u: Graduate): Program {
  return {
    id: u.id,
    name: u.name,
    entry: 'graduate',
    timing: 'graduate',
    length: u.length ?? '4 years',
    tests: u.tests ?? ['ucat-uk'],
    testNote: u.testNote,
    interview: u.interview,
    grades: u.degree,
    prerequisites: [u.degree, ...(u.other ? [u.other] : [])],
    applyVia: ['ucas'],
    applyNote: 'Apply through UCAS in the final year of your degree or after it.',
    cycle: UCAS_MED.cycle,
    keyDates: UCAS_MED.keyDates,
    steps: [
      { label: 'Check your degree subject and class meet the requirements' },
      { label: 'Write your UCAS personal statement', templateId: 'personal-statement' },
      { label: 'Ask a referee (usually an academic) for your UCAS reference', templateId: 'referee-request' },
      { label: 'Submit your UCAS application', dateId: 'ucas-deadline' },
      interviewPrep,
      { label: 'Reply to your offers in UCAS by your reply date' },
    ],
    costs: u.costs ?? costs(u.nation, u.who),
    pathways: u.pathways ?? [],
    notes: u.notes,
    who: u.who,
    sources: sources(short, u.url, u.msc),
    lastChecked: CHECKED,
  };
}

const MSC = (slug: string) => `https://www.medschools.ac.uk/courses/${slug}/`;
const MMI = 'Multiple mini interviews (MMI).';
const gateway = (detail: string): Pathway => ({ kind: 'other', name: 'Foundation or gateway year', detail });

function school(id: string, name: string, short: string, region: string, city: string, programs: Program[]): School {
  return { id, name, short, country: 'UK', region, city, programs };
}

// ───────────────────────────── Dentistry (2027 entry) ─────────────────────────────
// Checked 14 Dec 2026 on each university's own course or admissions page (and UCAS
// for Dundee and Manchester). Where a page doesn't state the interview format, we say so.
const CHECKED_DENT = '2026-12-14';
const UCAS_DENT_DATES = UCAS_MED.keyDates.map((d) => ({ ...d, label: d.label.replace(/medicine/g, 'dentistry') }));
const NOT_STATED = 'Interview required. The course page does not state the format; details come with the invitation.';

/** Standard 5-year BDS from school. Reuses the A100 shape, relabelled for dentistry. */
function bds(short: string, u: SchoolLeaver): Program {
  const p = a100(short, { ...u, length: u.length ?? '5 years' });
  return {
    ...p,
    course: 'dentistry',
    applyNote: 'Apply through UCAS by 15 October. You can choose up to 4 dentistry courses (a 5th choice can be a non-dental course).',
    keyDates: UCAS_DENT_DATES,
    steps: p.steps.map((st) => (st.dateId === 'ucas-deadline' ? { ...st, label: 'Submit your UCAS application with up to 4 dentistry choices' } : st)),
    sources: [{ label: `${short}: course page`, url: u.url }, ...(u.msc && u.msc !== u.url ? [{ label: `${short}: admissions detail`, url: u.msc }] : []), UCAS_MED.sources[0]],
    lastChecked: CHECKED_DENT,
  };
}

/** Graduate-entry BDS. */
function bdsGrad(short: string, u: Graduate): Program {
  const p = gem(short, u);
  return {
    ...p,
    course: 'dentistry',
    keyDates: UCAS_DENT_DATES,
    sources: [{ label: `${short}: course page`, url: u.url }, ...(u.msc && u.msc !== u.url ? [{ label: `${short}: admissions detail`, url: u.msc }] : []), UCAS_MED.sources[0]],
    lastChecked: CHECKED_DENT,
  };
}

/** School id → dentistry programs to add to that school. */
const DENTAL_UK: Record<string, Program[]> = {
  kcl: [bds('King\'s', { id: 'kcl-a205', name: 'BDS Dentistry (A205)', nation: 'england', url: 'https://www.kcl.ac.uk/study/undergraduate/courses/dentistry-bds/entry-requirements', msc: 'https://www.kcl.ac.uk/study/undergraduate/courses/dentistry-bds/entry-requirements',
    offer: 'A*AA', subjects: 'A in Biology or Chemistry, plus A in one of Biology, Chemistry, Physics, Maths or Psychology', gcse: 'English Language and Maths at 6/B', ib: '38 (HL 6 in Chemistry or Biology plus 6 in another listed subject)',
    testNote: 'UCAT in the year you apply. No fixed threshold; the average of the four subtests counts most, and SJ is considered at shortlisting.', interview: 'Remote panel interview with two interviewers (previously in-person MMIs).',
    pathways: [
      { kind: 'other', name: 'Graduate/Professional Entry (A202)', detail: '2:1 (or 2:2 plus a merit master\'s) and A-level Biology or Chemistry at B plus a second subject at B.' },
      { kind: 'equity', name: 'Enhanced Support Dentistry Programme (A206)', detail: 'For students from non-selective state schools in a London borough. Apply to A206 and A205 together; each is assessed separately.' },
    ],
    notes: ['No contextual offer: contextual information is considered at assessment.'] })],
  qmul: [bds('Queen Mary', { id: 'qmul-a200', name: 'BDS Dentistry (A200)', nation: 'england', url: 'https://www.qmul.ac.uk/undergraduate/coursefinder/courses/2027/dentistry/index.html', msc: 'https://www.qmul.ac.uk/undergraduate/coursefinder/courses/2027/dentistry/index.html',
    offer: 'A*AA', notes: ['A-levels in one sitting, within two years.'], subjects: 'Biology or Chemistry, plus a second science (Chemistry, Biology, Physics or Maths)', gcse: 'six at 777666, including Biology, Chemistry, English and Maths', ib: '37 (HL 666 incl. Chemistry or Biology and a second science)',
    testNote: 'UCAT in the 4th decile or above, and Situational Judgement Band 1–3.', interview: NOT_STATED,
    contextual: 'AAA, same subject rules.' })],
  uea: [bds('UEA', { id: 'uea-a200', name: 'BDS Dental Surgery (A200), new from 2027', nation: 'england', url: 'https://www.uea.ac.uk/course/undergraduate/bds-dental-surgery/2027-28', msc: 'https://www.uea.ac.uk/course/undergraduate/bds-dental-surgery/2027-28',
    offer: 'AAA', subjects: 'Biology or Chemistry', gcse: 'six at 6/B, including Maths, English Language and two sciences (or Double Science)',
    testNote: 'UCAT in the year you apply. No cut-off: the overall score ranks for interview and is combined with the interview score for offers. SJ feeds into the interview score.', interview: 'Multiple mini interviews on campus: 5-minute stations with 1.5 minutes to prepare, November to March.',
    notes: ['First intake September 2027. No deferred entry; you must be 18 by the start.'] })],
  bristol: [bds('Bristol', { id: 'bristol-a206', name: 'BDS Dentistry (A206)', nation: 'england', url: 'https://www.bristol.ac.uk/study/undergraduate/dentistry/bds-dentistry/', msc: 'https://www.bristol.ac.uk/study/undergraduate/dentistry/bds-dentistry/',
    offer: 'AAA', subjects: 'Chemistry plus one of Biology, Physics, Maths or Further Maths', gcse: 'Maths 7/A and English 4/C', ib: '36 (18 at HL incl. 6,6 in Chemistry and Biology, Physics or Maths)',
    testNote: 'UCAT total excluding Situational Judgement selects for interview. 2026 thresholds were 2340 (home) and 1970 (overseas); they change each year.', interview: 'Interviews between November and April (format not stated on the course page).',
    contextual: 'ABB (A in Chemistry), or IB 32.',
    pathways: [gateway('Gateway to Dentistry (A208) for applicants from under-represented backgrounds.')] })],
  plymouth: [bds('Plymouth', { id: 'plymouth-a206', name: 'BDS Dental Surgery (A206)', nation: 'england', url: 'https://www.ucas.com/explore/courses/4bb1a7b8-c23e-493a-4af9-c3c343ffd08b/dental-surgery?studyYear=2027', msc: 'https://www.ucas.com/explore/courses/4bb1a7b8-c23e-493a-4af9-c3c343ffd08b/dental-surgery?studyYear=2027',
    offer: 'AAB to A*AA', subjects: 'Biology plus one of Chemistry, Maths, Physics or Psychology', ib: '36–38 (HL 6,6 in Biology and another listed science)',
    tests: ['ucat-uk', 'gamsat-uk'], testNote: 'UCAT for school leavers (GAMSAT if your Level 3 qualifications are more than five years old). Shortlisting uses academic qualifications.', interview: MMI })],
  birmingham: [bds('Birmingham', { id: 'bham-a200', name: 'BDS Dental Surgery (A200)', nation: 'england', url: 'https://www.birmingham.ac.uk/about/college-of-medicine-and-health/dentistry/undergraduate/applying-to-dentistry/entry-requirements', msc: 'https://www.birmingham.ac.uk/about/college-of-medicine-and-health/dentistry/undergraduate/applying-to-dentistry/entry-requirements',
    offer: 'AAA', subjects: 'Chemistry and Biology (or Human Biology); no resits', gcse: 'seven, with English and Maths at 7/A and Biology and Chemistry (or double science) at 8/A*', ib: '32 (HL 666 incl. Chemistry and Biology)',
    testNote: 'UCAT before 15 October. Academic criteria first, then total UCAT score shortlists for interview (no published threshold).', interview: NOT_STATED,
    contextual: 'Contextual consideration for free school meals in the last six years or time in local authority care.' })],
  leeds: [bds('Leeds', { id: 'leeds-a200', name: 'Dental Surgery BChD (A200)', nation: 'england', url: 'https://courses.leeds.ac.uk/202728/j926/dental-surgery-bchd', msc: 'https://medicinehealth.leeds.ac.uk/dentistry/doc/den-applying',
    offer: 'AAA', subjects: 'Biology and Chemistry, practicals passed', gcse: 'six at 6/B incl. Chemistry, Biology (or Dual Science), English and Maths, completed before applying', ib: '35 (HL 6 in Chemistry, Biology and one more; SL 5+)',
    testNote: 'UCAT in the year you apply. No cut-off.', interview: 'Online multiple mini interviews, usually in February.',
    contextual: 'Access to Leeds: typically ABB with Biology and Chemistry (A in one of them).' })],
  liverpool: [bds('Liverpool', { id: 'liverpool-a200', name: 'BDS Dental Surgery (A200)', nation: 'england', url: 'https://www.liverpool.ac.uk/courses/dental-surgery-bds/2027', msc: 'https://www.liverpool.ac.uk/courses/dental-surgery-bds/2027',
    offer: 'AAA', notes: ['A-levels at the first sitting; no resits.'], subjects: 'Chemistry and Biology', ib: '36 (HL 6 in Chemistry and Biology)',
    testNote: 'UCAT in the year you apply. No set cut-off; Situational Judgement Band 4 is not competitive. Considered with a non-academic questionnaire.', interview: NOT_STATED,
    contextual: 'Up to two grades lower, applied automatically.' })],
  manchester: [bds('Manchester', { id: 'manchester-a206', name: 'BDS Dentistry, first year entry (A206)', nation: 'england', url: 'https://www.ucas.com/explore/courses/c94ed3c2-8789-20f9-f87f-297b323cb662/dentistry-bds-first-year-entry', msc: 'https://www.bmh.manchester.ac.uk/study/dentistry/apply/',
    offer: 'AAA', subjects: 'Chemistry and Biology (or Human Biology); practicals passed', gcse: 'seven at 7/A incl. English Language and Maths, with two sciences at 6/B', ib: '36 (HL 666 incl. Chemistry and Biology)',
    testNote: 'UCAT in the year you apply; results last one cycle. Situational Judgement Band 3 or 4 is not considered.', interview: 'Interviews January to March, in person in Manchester for home applicants. No offers without interview.',
    contextual: 'AAB, same subjects.' })],
  newcastle: [bds('Newcastle', { id: 'ncl-a206', name: 'BDS Dental Surgery (A206)', nation: 'england', url: 'https://www.ncl.ac.uk/undergraduate/degrees/a206', msc: 'https://www.ncl.ac.uk/mediav8/dental/files/SDS%20Admissions%20Policy%202027.pdf',
    offer: 'AAA', notes: ['AAA is the usual offer named in the 2027 admissions policy; check the course page for subjects.'], subjects: 'See the course page for required subjects',
    testNote: 'UCAT required, valid for that year only. No minimum: applicants are ranked and the interview cut-off varies.', interview: 'Online semi-structured panel interview, about 20 minutes with two selectors, usually February to March.',
    contextual: 'PARTNERS programme: two grades lower (e.g. ABB).' })],
  sheffield: [bds('Sheffield', { id: 'sheffield-a200', name: 'BDS Dental Surgery (A200)', nation: 'england', url: 'https://sheffield.ac.uk/dentalschool/undergraduate/dental-surgery-admissions-and-selection-process-2027', msc: 'https://sheffield.ac.uk/dentalschool/undergraduate/dental-surgery-admissions-and-selection-process-2027',
    offer: 'AAA', subjects: 'Chemistry and Biology, plus a pass in any science practical', gcse: 'most interviewees have at least six at 7/A incl. Maths, English Language and science',
    testNote: 'UCAT cognitive score average or above and Situational Judgement Band 1 or 2 to pass the first stage; cognitive score then ranks for about 300 interviews.', interview: 'On campus, 22 to 26 February 2027: a 15-minute semi-structured interview (two academics and a dental student) plus a group task.',
    contextual: 'Access+ and Access to Dentistry: alternative offers, normally no more than one grade per A-level below.' })],
  lancashire: [bdsGrad('Lancashire', { id: 'lancashire-a202', name: 'BDS Dental Surgery, graduate entry (A202)', nation: 'england', url: 'https://www.lancashire.ac.uk/undergraduate/courses/dental-surgery-bds', msc: 'https://www.lancashire.ac.uk/undergraduate/courses/dental-surgery-bds',
    degree: '2:1 in a biomedical discipline', other: 'Three A-levels at C or above, two from Biology, Physics, Chemistry or Maths; GCSE English and Maths at B',
    testNote: 'UCAT ranks applications for interview.', interview: NOT_STATED })],
  aberdeen: [bdsGrad('Aberdeen', { id: 'aberdeen-a201', name: 'BDS Dentistry, graduate entry (A201)', nation: 'scotland', url: 'https://www.abdn.ac.uk/study/undergraduate/degree-programmes/534/A201/', msc: 'https://www.abdn.ac.uk/dental/study/bds/entrance-requirements/ucat/',
    degree: 'First or 2:1 Honours in a medical or health-related science (medicine degrees also considered)', other: 'CC at A-level or CCCC at Higher',
    testNote: 'UCAT in the year you apply. No cut-off: interview selection weights academics 60% and UCAT (VR, DM, QR) 40%; SJ only breaks ties.', interview: NOT_STATED })],
  dundee: [bds('Dundee', { id: 'dundee-a200', name: 'BDS Dentistry (A200)', nation: 'scotland', url: 'https://dundee.ac.uk/undergraduate/dentistry/entry-requirements', msc: 'https://www.ucas.com/explore/courses/0ded64d7-a59c-9f26-0082-0586167fed2c/dentistry?studyYear=2027',
    offer: 'A*AA', notes: ['A-levels at the first sitting.'], subjects: 'Biology and Chemistry', gcse: 'English and Maths at 6/B (A* in most subjects to be competitive)', ib: '37 (HL 666 incl. Biology and Chemistry; SL average 6)', highers: 'AAAAB plus BBB at Advanced Higher incl. Biology or Chemistry',
    testNote: 'UCAT before you apply. Feeds the pre-interview rank; no cut-off.', interview: NOT_STATED,
    contextual: 'Widening access: Highers AAABB (A in Chemistry or Biology) plus BB at Advanced Higher.' })],
  glasgow: [bds('Glasgow', { id: 'glasgow-a200', name: 'BDS Dentistry (A200)', nation: 'scotland', url: 'https://www.gla.ac.uk/undergraduate/2026/dentistry/', msc: 'https://www.gla.ac.uk/schools/medicine/dental/undergraduate/ucat/',
    offer: 'AAA', subjects: 'Chemistry and Biology at A', gcse: 'six at 7/A incl. Maths or Physics, and English', ib: '36 (HL 666 incl. Chemistry, Biology and Maths or Physics)', highers: 'AAAAB (S5) plus BB at Advanced Higher incl. Biology and Chemistry',
    testNote: 'UCAT required for all routes.', interview: 'Interview invitations late January or early February (format not stated on the course page).',
    contextual: 'Access Glasgow / Reach: Highers AAABB plus B at Advanced Higher.' })],
  cardiff: [bds('Cardiff', { id: 'cardiff-a200', name: 'BDS Dental Surgery (A200)', nation: 'wales', url: 'https://www.cardiff.ac.uk/study/undergraduate/courses/2027/dental-surgery-bds', msc: 'https://www.cardiff.ac.uk/study/undergraduate/courses/2027/dental-surgery-bds',
    offer: 'AAA', subjects: 'Biology and Chemistry (science practicals passed)', gcse: 'English Language 6/B plus six others incl. science at AA/77', ib: '36 (HL 666 incl. Biology and Chemistry)',
    testNote: 'UCAT before you apply; scores may be used in selection.', interview: MMI,
    contextual: 'Eligible applicants get an offer at the lower end of the grade range.' })],
  qub: [bds('Queen\'s Belfast', { id: 'qub-a200', name: 'BDS Dentistry (A200)', nation: 'ni', url: 'https://www.qub.ac.uk/directorates/MRCI/admissions/FileStore/QUB-Admissions-Policy-Statement-for-Dentistry-2026.pdf', msc: 'https://www.qub.ac.uk/directorates/MRCI/admissions/FileStore/QUB-Admissions-Policy-Statement-for-Dentistry-2026.pdf',
    offer: 'AAA', subjects: 'Chemistry and Biology (or Human Biology)', gcse: 'Maths and English if not at AS/A-level; best nine GCSEs are scored', ib: '36 (HL 666 incl. Chemistry and Biology)',
    testNote: 'Home applicants only: UCAT (VR, DM, QR) earns 0–9 points by percentile, added to 36 academic points to rank for interview. SJ may be used for borderline cases.', interview: 'Interview in Belfast for home applicants (online for international). Offers rest on the interview alone.',
    notes: ['Details are from the 2026-entry admissions policy; check for the 2027 version.', '15 places for international applicants, assessed without UCAT.'] })],
};

/** Dental-only schools (no medicine program). */
const DENTAL_ONLY_UK: School[] = [
  school('portsmouth', 'University of Portsmouth', 'Portsmouth', 'SEE', 'Portsmouth', [
    bds('Portsmouth', { id: 'portsmouth-b758', name: 'BDS Dental Surgery (B758)', nation: 'england', url: 'https://www.port.ac.uk/study/courses/undergraduate/bds-dental-surgery', msc: 'https://www.port.ac.uk/study/courses/undergraduate/bds-dental-surgery',
      offer: 'AAA', subjects: 'Biology plus one other science (Chemistry, Physics, Maths or Psychology)', gcse: 'English and Maths at 7/A, two sciences at 6/B', ib: '30 (HL 666 incl. Biology and one other science)',
      testNote: 'UCAT in the year you apply (Casper not accepted). No published cut-off; read with your statement and grades.', interview: 'About 20 minutes, online (Teams) or on campus, with an academic: scenario questions on GDC and NHS values.' }),
  ]),
];

const UK_MED_SCHOOLS: School[] = [
  // ───────────────────────────── London ─────────────────────────────
  school('brunel', 'Brunel University of London', 'Brunel', 'LDN', 'London (Uxbridge)', [
    a100('Brunel', { id: 'brunel-a100', name: 'MBBS Medicine (A100)', nation: 'england', url: MSC('brunel-medicine-a100'), msc: MSC('brunel-medicine-a100'),
      offer: 'AAA or AAB', subjects: 'A in Biology or Chemistry, A in a second science or Maths, A or B in a third subject', gcse: 'at least 5 at grade 6, Maths 5, two sciences at 6', ib: '36 (HL 6 and 5 in Biology or Chemistry plus a second science/Maths)',
      tests: ['ucat-uk', 'gamsat-uk'], testNote: 'UCAT or GAMSAT, considered with predicted grades when choosing who to interview.', interview: MMI }),
  ]),
  school('city-st-georges', 'City St George\'s, University of London', 'City St George\'s', 'LDN', 'London (Tooting)', [
    a100('City St George\'s', { id: 'csg-a100', name: 'MBBS Medicine (A100)', nation: 'england', url: 'https://www.citystgeorges.ac.uk/prospective-students/courses/undergraduate/medicine/2027', msc: MSC('city-st-georges-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry and Biology', gcse: 'five at grade 6 incl. English Language, Maths and Science', ib: '36 (HL 6 in Biology and Chemistry)',
      testNote: 'UCAT: at least 500 in each cognitive section plus an overall threshold set each year. SJT is used after interview.', interview: 'Multiple mini interviews; recorded video interviews may also be used.',
      contextual: 'Eligible UK applicants can get an offer two grades lower.' }),
    gem('City St George\'s', { id: 'csg-a101', name: 'MBBS Medicine Graduate Entry (A101)', nation: 'england', url: 'https://www.citystgeorges.ac.uk/prospective-students/courses/undergraduate/medicine-graduate-entry/2027', msc: MSC('city-st-georges-medicine-a101'),
      degree: '2:1 in any subject from the last 5 years (or 2:2 plus a UK postgraduate degree)', tests: ['gamsat-uk'], testNote: 'GAMSAT, at least 50 in each section.', interview: MMI, who: 'uk' }),
  ]),
  school('imperial', 'Imperial College London', 'Imperial', 'LDN', 'London (South Kensington)', [
    a100('Imperial', { id: 'imperial-a100', name: 'MBBS/BSc Medicine (A100)', length: '6 years (includes a BSc)', nation: 'england', url: 'https://www.imperial.ac.uk/study/courses/undergraduate/medicine/', msc: MSC('imperial-college-london-medicine-a100'),
      offer: 'A*AA', subjects: 'Biology and Chemistry (A* in one of them), plus a third subject, in one sitting', gcse: 'English Language grade B/6', ib: '38 minimum, typical 39 (HL 7 and 6 in Biology and Chemistry)',
      testNote: 'UCAT, used to shortlist for interview.', interview: 'Multiple mini interviews, in person and online.',
      contextual: 'UK applicants meeting criteria (e.g. care leavers, free school meals, most deprived areas) who reach the AAA minimum and the test threshold get a guaranteed interview.' }),
  ]),
  school('kcl', 'King\'s College London', 'King\'s', 'LDN', 'London (Guy\'s, St Thomas\', Denmark Hill)', [
    a100('King\'s', { id: 'kcl-a100', name: 'MBBS Medicine (A100)', nation: 'england', url: 'https://www.kcl.ac.uk/study/undergraduate/courses/medicine-mbbs', msc: MSC('kings-college-london-medicine-a100'),
      offer: 'See King\'s (A in Biology and Chemistry required)', subjects: 'Biology and Chemistry at grade A. General Studies, Critical Thinking and similar not accepted.', gcse: 'English Language and Maths grade 6/B', ib: '38 (HL 6 in Biology and Chemistry)',
      testNote: 'UCAT, used in a ranking to decide interviews.', interview: 'Online multiple mini interview.',
      pathways: [{ kind: 'equity', name: 'Extended Medical Degree Programme (A101)', detail: '6-year route for students from selected state schools in London and Kent and Medway.' }] }),
    gem('King\'s', { id: 'kcl-a102', name: 'MBBS Graduate/Professional Entry (A102)', nation: 'england', url: 'https://www.kcl.ac.uk/study/undergraduate/courses/medicine-graduate-professional-entry-mbbs', msc: MSC('kings-college-london-medicine-a102'),
      degree: '2:1 in a bioscience degree with Biology and Chemistry content', testNote: 'UCAT, used in ranking for interview.', interview: 'Online multiple mini interview.', who: 'uk' }),
  ]),
  school('qmul', 'Queen Mary University of London (Barts)', 'Queen Mary', 'LDN', 'London (Whitechapel)', [
    a100('Queen Mary', { id: 'qmul-a100', name: 'MBBS Medicine (A100)', nation: 'england', url: 'https://www.qmul.ac.uk/fmd/study/undergraduate/courses/a100/', msc: MSC('queen-mary-medicine-a100'),
      offer: 'A*AA', subjects: 'Chemistry or Biology, a further science, and any third subject, in one sitting', gcse: 'six at 777666 incl. Biology, Chemistry, English and Maths', ib: '37 (HL 666 incl. Chemistry or Biology and another science)',
      testNote: 'UCAT. Below the 4th decile or SJT Band 4 is not taken further.', interview: 'Online panel interview.',
      contextual: 'AAA (or IB 36) for eligible UK applicants; care leavers AAB.' }),
    gem('Queen Mary', { id: 'qmul-a101', name: 'MBBS Graduate Entry (A101)', nation: 'england', url: 'https://www.qmul.ac.uk/fmd/study/undergraduate/courses/a101/', msc: MSC('queen-mary-medicine-a101'),
      degree: '2:1 in a listed bioscience subject, or any subject plus BB in Chemistry/Biology and another science at A-level', testNote: 'UCAT; 4th decile or above and not SJT Band 4.', interview: 'Online panel interview.', who: 'uk' }),
  ]),
  school('st-marys', 'St Mary\'s University, Twickenham', 'St Mary\'s', 'LDN', 'London (Twickenham)', [
    a100('St Mary\'s', { id: 'stmarys-a100', name: 'MBBS Medicine (A100)', nation: 'england', who: 'international', url: 'https://www.stmarys.ac.uk/courses/undergraduate/mbbs-medicine-degree', msc: MSC('st-marys-university-twickenham-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry or Biology plus another science (Biology, Chemistry, Physics or Maths)', gcse: 'six at grade 6 incl. Maths, English, Biology and Chemistry', ib: '36 (HL 6, 6, 6 incl. Chemistry or Biology)',
      tests: ['none'], testNote: 'No admissions test (no UCAT, GAMSAT or MCAT).', interview: MMI,
      notes: ['Currently for international students only. Home places are expected later.'] }),
  ]),
  school('ucl', 'University College London', 'UCL', 'LDN', 'London (Bloomsbury)', [
    a100('UCL', { id: 'ucl-a100', name: 'MBBS/BSc Medicine (A100)', length: '6 years (includes a BSc)', nation: 'england', url: 'https://www.ucl.ac.uk/medical-sciences/divisions/medical-school', msc: MSC('ucl-medicine-a100'),
      offer: 'A*AA', subjects: 'Biology and Chemistry, one at A*', gcse: 'English Language and Maths grade 6/B', ib: '39 (HL 7 and 6 in Biology and Chemistry, no HL below 5)',
      testNote: 'UCAT total score shortlists; SJT breaks ties.', interview: 'Multiple mini interviews (in person for UK applicants).',
      contextual: 'AAB (AA in Biology and Chemistry) for eligible UK applicants through Access UCL.' }),
  ]),

  // ─────────────────────── South East and East ───────────────────────
  school('aru', 'Anglia Ruskin University', 'Anglia Ruskin', 'SEE', 'Chelmsford', [
    a100('Anglia Ruskin', { id: 'aru-a100', name: 'MBChB Medicine (A100)', nation: 'england', who: 'uk', url: MSC('anglia-ruskin-medicine-a100'), msc: MSC('anglia-ruskin-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry or Biology, plus one of Biology, Chemistry, Maths, Physics or Psychology, plus one other', gcse: 'grade 5 in English Language, Maths and two sciences', ib: '36 (HL 666)',
      testNote: 'UCAT score ranks applicants for interview.', interview: MMI,
      contextual: 'ABB, and/or a lower UCAT threshold or guaranteed interview for eligible applicants.',
      pathways: [gateway('MBChB Medicine with Gateway Year (A101), 6 years.')] }),
  ]),
  school('bsms', 'Brighton and Sussex Medical School', 'BSMS', 'SEE', 'Brighton', [
    a100('BSMS', { id: 'bsms-a100', name: 'BM BS Medicine (A100)', nation: 'england', url: 'https://www.bsms.ac.uk/undergraduate/our-course/index.aspx', msc: MSC('brighton-and-sussex-medicine-a100'),
      offer: 'AAA', subjects: 'Biology or Chemistry, plus one of Biology, Chemistry, Maths or Physics', gcse: 'Maths and English grade 6', ib: '36 (HL 6 in Biology or Chemistry and one more science/Maths)',
      testNote: 'UCAT after academic screening; SJT band 1 to 3 needed for 2027 entry.', interview: MMI,
      contextual: 'AAB (incl. Biology and Chemistry); about 30% of interviews are reserved for contextual applicants.' }),
  ]),
  school('buckingham', 'University of Buckingham', 'Buckingham', 'SEE', 'Buckingham', [
    a100('Buckingham', { id: 'buckingham-71a8', name: 'MBChB Medicine (71A8), January start', length: '4.5 years', nation: 'england', url: 'https://www.buckingham.ac.uk/courses/undergraduate/mb-chb-medicine-4.5-year-degree', msc: MSC('buckingham-medicine-71a8'),
      offer: 'ABB', subjects: 'Chemistry or Biology', gcse: 'English and Maths grade 4', ib: '34 (HL 6 in Chemistry or Biology, 5 in the other)',
      tests: ['psychometric'], testNote: 'Buckingham\'s own computer-based Multiple Mini Assessment.', interview: MMI,
      costs: ['Private university: fees are much higher than standard UK fees (see Buckingham\'s fees page).', UCAS_MED.fee],
      notes: ['Starts in January. Apply through UCAS or directly; the course page gives a 30 September deadline for January 2027.'] }),
  ].map((p) => ({ ...p, applyVia: ['ucas', 'buckingham'] as Program['applyVia'], keyDates: [
    { id: 'apply', label: 'Buckingham application deadline (January start)', month: 9, day: 30, yearOffset: 0, kind: 'apply' as const },
    { id: 'start', label: 'Course starts (January)', month: 1, yearOffset: 1, kind: 'start' as const, approx: true },
  ], steps: p.steps.map((s) => (s.dateId === 'ucas-deadline' ? { ...s, label: 'Apply through UCAS or directly to Buckingham', dateId: 'apply' } : s)) }))),
  school('cambridge', 'University of Cambridge', 'Cambridge', 'SEE', 'Cambridge', [
    a100('Cambridge', { id: 'cambridge-a100', name: 'MB BChir Medicine (A100)', length: '6 years', nation: 'england', url: 'https://www.undergraduate.study.cam.ac.uk/courses/medicine-mb-bchir', msc: MSC('cambridge-medicine-a100'),
      offer: 'A*A*A', subjects: 'Chemistry, plus at least one of Biology, Physics or Maths', gcse: 'no specific requirement', ib: '41 to 42 (HL 776 incl. Chemistry and another science/Maths)',
      testNote: 'UCAT overall cognitive score (SJT not used for 2027 entry). No minimum.', interview: 'Traditional panel interviews (in person and online).',
      notes: ['You apply to a college through UCAS. Oxford and Cambridge: you can apply to only one of them in a year.'] }),
    gem('Cambridge', { id: 'cambridge-a101', name: 'MB BChir Graduate Course (A101)', nation: 'england', url: 'https://www.undergraduate.study.cam.ac.uk/courses/medicine-graduate-course-mb-bchir', msc: MSC('cambridge-medicine-a101'),
      degree: '2:1 in any subject', other: 'A*AA at A-level (ABB with a first); A in A-level Chemistry expected', testNote: 'UCAT overall cognitive score. No minimum.', interview: 'Online MMI plus an asynchronous video.', who: 'uk' }),
  ]),
  school('uea', 'University of East Anglia', 'UEA', 'SEE', 'Norwich', [
    a100('UEA', { id: 'uea-a100', name: 'MBBS Medicine (A100)', nation: 'england', url: 'https://www.uea.ac.uk/course/undergraduate/mbbs-medicine', msc: 'https://www.medschools.ac.uk/?p=3665',
      offer: 'AAA', subjects: 'Biology or Chemistry', gcse: 'six at grade 7/A incl. Maths and two sciences; English Language 5/B', ib: '34 (HL 666 incl. Biology or Chemistry)',
      testNote: 'UCAT.', interview: MMI, pathways: [gateway('MBBS Medicine with a Gateway Year (A104), 6 years.')] }),
    gem('UEA', { id: 'uea-a101', name: 'MBBS Graduate Entry (A101)', nation: 'england', url: 'https://www.uea.ac.uk/course/undergraduate/mbbs-medicine-graduate-entry', msc: MSC('uea-medicine-a101'),
      degree: '2:1 in any subject (with GAMSAT) or a biomedical degree (with UCAT), within 5 years', tests: ['gamsat-uk', 'ucat-uk'], testNote: 'GAMSAT ranks for interview; UCAT only with a recent biomedical degree.', interview: MMI, who: 'uk' }),
  ]),
  school('hertfordshire', 'University of Hertfordshire', 'Hertfordshire', 'SEE', 'Hatfield', [
    a100('Hertfordshire', { id: 'herts-a100', name: 'MBBS Medicine (A100)', nation: 'england', who: 'international', url: 'https://www.herts.ac.uk/courses/undergraduate/mbbs-medicine', msc: MSC('hertfordshire-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry and Biology, one sitting', gcse: 'five at grade 6 incl. English, Maths and science', ib: '36 (HL 6 in Chemistry or Biology, 5 in a second science/Maths)',
      testNote: 'UCAT ranks for interview; SJT band not used.', interview: MMI, notes: ['International students only for now; UK places expected later.'] }),
  ]),
  school('kmms', 'Kent and Medway Medical School', 'Kent and Medway', 'SEE', 'Canterbury', [
    a100('Kent and Medway', { id: 'kmms-a100', name: 'BM BS Medicine (A100)', nation: 'england', url: 'https://kmms.ac.uk/entry-requirements-2027/', msc: MSC('kent-and-medway-medical-school-medicine-a100'),
      offer: 'AAA to AAB', subjects: 'Biology or Chemistry, another science, and a third subject, same sitting', gcse: 'five at 9 to 6 incl. English Language, Maths and sciences', ib: '34 to 36 (HL 6 in sciences)',
      tests: ['ucat-uk', 'casper'], testNote: 'UCAT. Casper is also used for graduates, international applicants and some school leavers.', interview: 'Multiple mini interviews (online and in person).',
      contextual: 'No separate lower offer: grades are read against your school\'s average.' }),
  ]),
  school('oxford', 'University of Oxford', 'Oxford', 'SEE', 'Oxford', [
    a100('Oxford', { id: 'oxford-a100', name: 'BM BCh Medicine (A100)', length: '6 years', nation: 'england', url: 'https://www.medsci.ox.ac.uk/study/medicine/pre-clinical/requirements', msc: MSC('oxford-medicine-a100'),
      offer: 'A*AA', subjects: 'At least A in Chemistry and in one of Biology, Physics or Maths; practicals passed', testNote: 'UCAT, used in shortlisting.', interview: 'College interviews.',
      notes: ['Must be 18 by 1 November of the year you start. Oxford and Cambridge: only one of them per year.', 'Entry figures from Oxford\'s 2025 requirements page; check the current page.'] }),
    gem('Oxford', { id: 'oxford-a101', name: 'BM BCh Graduate Entry (A101)', nation: 'england', url: 'https://www.ox.ac.uk/admissions/undergraduate/courses/course-listing/medicine-accelerated', msc: MSC('oxford-medicine-a101'),
      degree: '2:1 in an applied or experimental science', other: 'AAB at A-level incl. Chemistry plus Biology, Physics or Maths', testNote: 'UCAT deciles combined with an application score for shortlisting.', interview: 'Online panel interviews.' }),
  ]),
  school('southampton', 'University of Southampton', 'Southampton', 'SEE', 'Southampton', [
    a100('Southampton', { id: 'soton-a100', name: 'BMBS Medicine BM5 (A100)', nation: 'england', url: 'https://www.southampton.ac.uk/courses/medicine-bm5-degree-bmbs', msc: MSC('southampton-medicine-a100'),
      offer: 'AAA', subjects: 'Biology plus one other science (Chemistry, Physics, Psychology, Sociology, Environmental Studies or Geography)', gcse: 'seven at grade 6 incl. English, Maths, Biology and Chemistry', ib: '36 (HL 6 in Biology and another science)',
      testNote: 'UCAT; top-ranked applicants go to a selection day.', interview: 'Selection day: panel interviews and group exercises.',
      contextual: 'AAB for school leavers flagged on two contextual criteria.', pathways: [{ kind: 'equity', name: 'BM6 (A102)', detail: '6-year widening access route.' }] }),
    gem('Southampton', { id: 'soton-a101', name: 'BMBS Graduate Entry BM4 (A101)', nation: 'england', url: 'https://www.southampton.ac.uk/courses/medicine-bm4-graduate-entry-degree-bmbs', msc: MSC('southampton-medicine-a101'),
      degree: '2:1 in any subject', other: '4 GCSEs at grade 4 incl. English, Maths, Biology and Chemistry (or combined science)', testNote: 'UCAT ranks applicants for the selection day.', interview: 'Selection day: panel interviews and group exercises.', who: 'uk' }),
  ]),
  school('surrey', 'University of Surrey', 'Surrey', 'SEE', 'Guildford', [
    gem('Surrey', { id: 'surrey-a101', name: 'BMBS Graduate Entry (A101)', nation: 'england', url: 'https://www.surrey.ac.uk/undergraduate/medicine-graduate-entry', msc: MSC('surrey-medicine-a101'),
      degree: '2:1 in any subject', other: 'GCSE Maths and English grade C/4', tests: ['gamsat-uk', 'ucat-uk'], testNote: 'GAMSAT for any degree; UCAT accepted for Biochemistry, Biology, Biomedical Science, Chemistry or Natural Sciences degrees.', interview: 'Online multiple mini interviews.' }),
  ]),

  // ─────────────────────────── South West ───────────────────────────
  school('bristol', 'University of Bristol', 'Bristol', 'SWE', 'Bristol', [
    a100('Bristol', { id: 'bristol-a100', name: 'MB ChB Medicine (A100)', nation: 'england', url: 'https://www.bristol.ac.uk/study/undergraduate/medicine/mb-chb-medicine/', msc: 'https://www.medschools.ac.uk/?p=3331',
      offer: 'AAA', subjects: 'Chemistry plus one of Biology, Physics, Maths or Further Maths', gcse: 'Maths grade 7/A and English grade 4/C', ib: '36 (18 at HL, HL 6 in Chemistry and Biology/Physics/Maths)',
      testNote: 'UCAT total (without SJT) selects for interview. 2026 threshold was 2240 (home) and 2270 (overseas); it changes each year.', interview: 'Interviews between November and April.',
      contextual: 'ABB (A in Chemistry) or IB 32 for eligible applicants.', pathways: [gateway('MB ChB Gateway to Medicine (A108), 6 years.')],
      costs: ['Home £10,050 and international £47,600 in year 1 (2027/28).', UCAS_MED.fee] }),
  ]),
  school('exeter', 'University of Exeter', 'Exeter', 'SWE', 'Exeter and Truro', [
    a100('Exeter', { id: 'exeter-a100', name: 'BMBS Medicine (A100)', nation: 'england', url: 'https://www.exeter.ac.uk/undergraduate-degrees/bmbs-medicine/', msc: MSC('exeter-medicine-a100'),
      offer: 'A*AA', subjects: 'A in Biology and Chemistry', gcse: 'English Language grade 6/B', ib: '38 (766, HL 6 in Biology and Chemistry)',
      tests: ['ucat-uk', 'gamsat-uk'], testNote: 'UCAT for school leavers; GAMSAT for others. Used for interview selection.', interview: 'Online multiple mini interviews.',
      contextual: 'Up to three grades lower for eligible UK applicants (not guaranteed).' }),
  ]),
  school('plymouth', 'University of Plymouth', 'Plymouth', 'SWE', 'Plymouth', [
    a100('Plymouth', { id: 'plymouth-a100', name: 'BMBS Medicine (A100)', nation: 'england', url: 'https://www.plymouth.ac.uk/courses/undergraduate/bmbs-bachelor-of-medicine-bachelor-of-surgery', msc: MSC('plymouth-medicine-a100'),
      offer: 'AAA', subjects: 'A in Biology and A in a second science (Chemistry, Physics, Maths or Psychology)', gcse: 'seven at grade 4 incl. English, Maths and two sciences', ib: '36 to 38 (HL 6 in Biology and another science)',
      testNote: 'UCAT, used with your qualifications to select for interview.', interview: 'Online multiple mini interviews.',
      contextual: 'AAB for widening access applicants.', pathways: [gateway('BMBS with a Foundation Year (A102), 6 years.')] }),
  ]),

  // ─────────────────────────── Midlands ───────────────────────────
  school('aston', 'Aston University', 'Aston', 'MID', 'Birmingham', [
    a100('Aston', { id: 'aston-a100', name: 'MBChB Medicine (A100)', nation: 'england', url: 'https://www.aston.ac.uk/study/courses/medicine-mbchb/september-2027', msc: MSC('aston-medicine-a100'),
      offer: 'A*AA', subjects: 'Chemistry and Biology (A* in one), any third subject except General Studies/Critical Thinking', gcse: 'six at grade 6 incl. English, Maths, Chemistry and Biology', ib: '37 (HL 7, 6, 6 incl. Chemistry and Biology)',
      testNote: 'UCAT total ranks for interview and offers; SJT bands 1 to 4 considered.', interview: 'Online MMI, usually December to March.',
      contextual: 'AAB (A in Chemistry and Biology) for eligible UK applicants.' }),
  ]),
  school('birmingham', 'University of Birmingham', 'Birmingham', 'MID', 'Birmingham', [
    a100('Birmingham', { id: 'bham-a100', name: 'MBChB Medicine (A100)', nation: 'england', url: 'https://www.birmingham.ac.uk/study/undergraduate/subjects/medicine-courses/medicine-and-surgery-mbchb', msc: MSC('birmingham-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry plus Biology, Physics or Maths', gcse: 'seven, with English Language, Maths and sciences at grade 6/B', ib: '32 (HL 6, 6, 6 incl. Biology and Chemistry)',
      testNote: 'UCAT forms part of the score for ranking and shortlisting.', interview: MMI,
      contextual: 'ABB for widening participation applicants (Pathways to Birmingham, UKWPMED).' }),
  ]),
  school('keele', 'Keele University', 'Keele', 'MID', 'Keele (Staffordshire)', [
    a100('Keele', { id: 'keele-a100', name: 'MBChB Medicine (A100)', nation: 'england', url: 'https://www.keele.ac.uk/study/undergraduate/undergraduatecourses/medicine/', msc: MSC('keele-medicine-a100'),
      offer: 'A*AA', subjects: 'Biology or Chemistry plus one more from an approved list, and a third reformed A-level', gcse: 'five at grade 7/A; English, Maths and sciences at least 6/B', ib: '37 (HL 7 or 6 in Biology or Chemistry)',
      testNote: 'UCAT: at least 1,700 and SJT band 3 (home); combined with a personal statement score to rank for interview.', interview: 'Two online interviews, each with several tasks.',
      contextual: 'One grade lower plus an extra shortlisting point.', pathways: [gateway('MBChB with a Foundation Year (A104), 6 years.')] }),
  ]),
  school('leicester', 'University of Leicester', 'Leicester', 'MID', 'Leicester', [
    a100('Leicester', { id: 'leicester-a100', name: 'MBChB Medicine (A100)', nation: 'england', url: 'https://le.ac.uk/study/medicine/entry-requirements/mbchb-2027', msc: MSC('leicester-medicine-a100'),
      offer: 'A*AA', subjects: 'Chemistry or Biology plus one of Biology, Chemistry, Physics, Maths or Psychology. AAA plus EPQ B (or AS A) also considered.', gcse: 'grade 6 in English Language, Maths and two sciences', ib: '34 (HL 766) or 36 (HL 666)',
      testNote: 'UCAT required every year you apply.', interview: 'Interview; selection is by scores.',
      contextual: 'AAA for UK applicants who complete Access Leicester or similar programmes.', pathways: [gateway('MBChB with a Foundation Year (A199), 6 years.')],
      notes: ['Must be 18 by 1 September of the year you start.'] }),
  ]),
  school('lincoln', 'University of Lincoln', 'Lincoln', 'MID', 'Lincoln', [
    a100('Lincoln', { id: 'lincoln-a100', name: 'MBChB Medicine (A100)', nation: 'england', who: 'uk', url: 'https://www.lincoln.ac.uk/medicalschool/admissionsguidance/', msc: 'https://www.medschools.ac.uk/?p=3650',
      offer: 'AAA', subjects: 'Biology (EPQ, General Studies, Critical Thinking not accepted)', gcse: 'six at grade 7 incl. Biology and Chemistry; English and Maths at least 6', ib: '36 (HL 6 in Biology)',
      testNote: 'UCAT forms an academic score for ranking; no set cut-off; SJT Band 4 is rejected.', interview: MMI,
      contextual: 'AAB (A in Biology).', pathways: [gateway('MBChB Medicine with Gateway Year (A106), 6 years.')] }),
  ]),
  school('nottingham', 'University of Nottingham', 'Nottingham', 'MID', 'Nottingham and Derby', [
    a100('Nottingham', { id: 'notts-a100', name: 'BMBS Medicine (A100)', nation: 'england', url: 'https://www.nottingham.ac.uk/studywithus/ugstudy/courses/UG/Medicine-BMBS-U6UBMBSC3.html', msc: MSC('nottingham-medicine-a100'),
      offer: 'AAA', subjects: 'Biology (or Human Biology) and Chemistry', gcse: 'six at grade 7 incl. Biology and Chemistry; Maths and English at 6', ib: '34 (HL 6 in Biology and Chemistry)',
      testNote: 'UCAT; SJT Band 4 not eligible; no fixed threshold.', interview: 'MMIs (in person for home applicants, online for international).',
      contextual: 'AAB, or ABB enhanced, with at least one A in Biology or Chemistry.', pathways: [gateway('BMBS with a Foundation Year (A108), 6 years.')] }),
    gem('Nottingham', { id: 'notts-a101', name: 'BMBS Graduate Entry (A101)', nation: 'england', url: 'https://www.nottingham.ac.uk/studywithus/ugstudy/courses/UG/Graduate-Entry-Medicine-BMBS-U6UGRDEM3.html', msc: MSC('nottingham-medicine-a101'),
      degree: '2:1 in any subject (2:2 with a taught master\'s at merit)', other: 'A-level Biology grade B if your degree has little biology; GCSE Maths 6', testNote: 'UCAT; SJT Band 4 rules you out; no fixed threshold.', interview: 'MMIs.' }),
  ]),
  school('warwick', 'University of Warwick', 'Warwick', 'MID', 'Coventry', [
    gem('Warwick', { id: 'warwick-a101', name: 'MBChB Medicine (A101), graduate entry', nation: 'england', url: 'https://warwick.ac.uk/fac/sci/med/', msc: MSC('warwick-medicine-a101'),
      degree: '2:1 in any subject (2:2 with a master\'s or doctorate)', testNote: 'UCAT.', interview: 'Multiple mini interviews (in person and online).' }),
  ]),
  school('worcester', 'University of Worcester (Three Counties Medical School)', 'Worcester', 'MID', 'Worcester', [
    gem('Worcester', { id: 'worcester-a101', name: 'MBChB Graduate Entry (A101)', nation: 'england', url: 'https://www.worcester.ac.uk/courses/medicine-graduate-entry-mbchb', msc: MSC('worcester-three-counties-medical-school-medicine-a101'),
      degree: 'First or 2:1 in any subject (or 2:2 with a master\'s or doctorate)', other: 'GCSE English and Maths grade 4; non-science graduates also need two science GCSEs', tests: ['ucat-uk', 'gamsat-uk', 'casper'], testNote: 'UCAT or GAMSAT ranks before interview; Casper is used as part of the MMI.', interview: 'In-person panel plus multiple mini interviews.' }),
  ]),

  // ─────────────────────── North of England ───────────────────────
  school('chester', 'University of Chester', 'Chester', 'NTH', 'Chester', [
    gem('Chester', { id: 'chester-a101', name: 'MBChB Graduate Entry (A101)', nation: 'england', url: 'https://www.chester.ac.uk/study/course-search/graduate-entry-medicine-mbchb/', msc: MSC('chester-medicine-a101'),
      degree: '2:1 in any subject (2:2 with a master\'s or PhD)', tests: ['ucat-uk', 'gamsat-uk'], testNote: 'UCAT, GAMSAT or MCAT. Widening participation applicants get a 60-point UCAT uplift.', interview: MMI }),
  ]),
  school('edge-hill', 'Edge Hill University', 'Edge Hill', 'NTH', 'Ormskirk', [
    a100('Edge Hill', { id: 'edgehill-a100', name: 'MBChB Medicine (A100)', nation: 'england', who: 'uk', url: 'https://www.edgehill.ac.uk/course/medicine/', msc: MSC('edge-hill-medicine-a100'),
      offer: 'AAA', subjects: 'Biology and Chemistry plus one other (A* in Biology or Chemistry lets the third be a B)', gcse: 'five at grade 6 incl. Biology, Chemistry, English and Maths', ib: '36 (HL 6 in Biology, Chemistry and one other)',
      testNote: 'UCAT ranks applicants; threshold set each cycle; SJT Band 4 is rejected.', interview: MMI,
      pathways: [gateway('MBChB with a Foundation Year (A110), 6 years.')] }),
  ]),
  school('hyms', 'Hull York Medical School', 'Hull York', 'NTH', 'Hull and York', [
    a100('Hull York', { id: 'hyms-a100', name: 'MB BS Medicine (A100)', nation: 'england', url: 'https://hyms.ac.uk/medicine/mbbs-medicine', msc: MSC('hull-york-medical-school-medicine-a100'),
      offer: 'AAA', subjects: 'See HYMS for required subjects', gcse: 'six at grades 9 to 4', testNote: 'UCAT.', interview: 'Interview (see HYMS for format).',
      pathways: [gateway('MB BS with a Gateway Year (A108), 6 years.')], notes: ['You are based in Hull or York for years 1 and 2.'] }),
  ]),
  school('lancaster', 'Lancaster University', 'Lancaster', 'NTH', 'Lancaster', [
    a100('Lancaster', { id: 'lancaster-a100', name: 'MBChB Medicine (A100)', nation: 'england', url: 'https://www.lancaster.ac.uk/lms/medicine-and-surgery/', msc: MSC('lancaster-medicine-a100'),
      offer: 'AAA', subjects: 'Two of Biology, Chemistry or Psychology (or AAB plus EPQ, a 4th AS or a 4th A-level at B)', gcse: 'eight, with Maths, English, Biology, Chemistry and Physics (or combined) at 6/B', ib: '36 (HL 6 in three subjects incl. two of Biology, Chemistry, Psychology)',
      testNote: 'UCAT ranking alone decides interviews.', interview: 'Multi-station interviews in January and February.',
      contextual: 'ABB for applicants meeting two or more widening participation criteria.', pathways: [gateway('MBChB with a Gateway Year (A104), 6 years.')] }),
  ]),
  school('lancashire', 'University of Lancashire', 'Lancashire', 'NTH', 'Preston', [
    a100('Lancashire', { id: 'lancashire-a100', name: 'MBBS Medicine (A100)', nation: 'england', url: 'https://www.lancashire.ac.uk/subjects/medicine', msc: MSC('lancashire-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry and one other science, one sitting', gcse: 'Maths and English grade 5/B', ib: '36 (HL 6 in Chemistry, another science and one other)',
      testNote: 'UCAT.', interview: 'Multiple mini interviews (in person and online).', contextual: 'AAB or IB 34.' }),
  ]),
  school('leeds', 'University of Leeds', 'Leeds', 'NTH', 'Leeds', [
    a100('Leeds', { id: 'leeds-a100', name: 'MBChB Medicine (A100)', nation: 'england', url: 'https://courses.leeds.ac.uk/5580/medicine-and-surgery-mbchb', msc: MSC('leeds-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry and Biology (A* not scored above A)', gcse: 'six at grade 6 incl. Maths, English, Biology and Chemistry', ib: '36 (HL 6 in three incl. Chemistry and Biology)',
      testNote: 'UCAT, used before interview.', interview: MMI, contextual: 'ABB through Access to Leeds.',
      pathways: [gateway('MBChB with a Gateway Year (A101), 6 years.')] }),
  ]),
  school('liverpool', 'University of Liverpool', 'Liverpool', 'NTH', 'Liverpool', [
    a100('Liverpool', { id: 'liverpool-a100', name: 'MBChB Medicine (A100)', nation: 'england', url: 'https://www.liverpool.ac.uk/courses/medicine-and-surgery-mbchb/2027', msc: MSC('liverpool-medicine-a100'),
      offer: 'AAA (or A*AB)', subjects: 'Chemistry, plus Biology, Physics or Maths, plus a third academic subject', gcse: '9 GCSEs incl. English, Maths, Biology and Chemistry at 6/B', ib: '36 (HL 666 incl. Chemistry)',
      testNote: 'UCAT; highest scorers interviewed; home applicants need SJT bands 1 to 3.', interview: MMI,
      contextual: 'Applicants from the most deprived postcodes or who are care-experienced may be considered with lower GCSE, UCAT or interview scores.', pathways: [gateway('Foundation to Medicine (Year 0).')] }),
    gem('Liverpool', { id: 'liverpool-a101', name: 'MBChB Graduate Entry (A101)', nation: 'england', url: 'https://www.liverpool.ac.uk/courses/medicine-and-surgery-graduate-entry-mbchb/2027-08', msc: MSC('liverpool-medicine-a101'),
      degree: '2:1 in any subject (or 2:2 with a master\'s or PhD)', tests: ['gamsat-uk'], testNote: 'GAMSAT, at least 50 in each section.', interview: MMI, who: 'uk' }),
  ]),
  school('manchester', 'University of Manchester', 'Manchester', 'NTH', 'Manchester', [
    a100('Manchester', { id: 'manchester-a106', name: 'MBChB Medicine (A106)', nation: 'england', url: 'https://www.manchester.ac.uk/study/undergraduate/courses/2027/01428/mbchb-medicine/', msc: MSC('manchester-medicine-a106'),
      offer: 'AAA', subjects: 'Biology or Chemistry, plus one of Chemistry, Biology, Physics, Psychology, Maths or Further Maths', gcse: 'seven at grade 7 incl. English, Maths and two sciences at least 6', ib: '36 (HL 666 incl. Chemistry or Biology and another science)',
      testNote: 'UCAT threshold set each year; SJT Band 3 or 4 not considered.', interview: 'Multiple mini interviews (in person and online).',
      contextual: 'AAB; ABB for UK refugees and care-experienced applicants.' }),
    gem('Manchester', { id: 'manchester-a101', name: 'MBChB Graduate Entry (A101)', nation: 'england', url: 'https://www.manchester.ac.uk/study/undergraduate/courses/2026/21177/mbchb-medicine-graduate-entry/', msc: MSC('manchester-medicine-graduate-entry-a101'),
      degree: '2:1 in life sciences or a health profession', other: 'GCSE English and Maths grade 6', testNote: 'UCAT threshold each year; SJT Band 1 or 2 needed.', interview: 'Multiple mini interviews.' }),
  ]),
  school('newcastle', 'Newcastle University', 'Newcastle (UK)', 'NTH', 'Newcastle upon Tyne', [
    a100('Newcastle', { id: 'ncl-a100', name: 'MB BS Medicine and Surgery (A100)', nation: 'england', url: 'https://www.ncl.ac.uk/undergraduate/2027/degrees/a100/', msc: MSC('newcastle-medicine-a100'),
      offer: 'AAA', subjects: 'See Newcastle for required subjects', ib: '36',
      testNote: 'UCAT; the threshold changes each cycle.', interview: 'Interview after an academic screen.',
      contextual: 'Contextual and PARTNERS offers can be up to three grades lower.', notes: ['Must turn 18 by the end of the first semester.'],
      costs: ['Home £10,050 and international £48,600 in year 1 (2027/28).', UCAS_MED.fee] }),
    gem('Newcastle', { id: 'ncl-a101', name: 'MB BS Accelerated Programme (A101)', nation: 'england', url: 'https://www.ncl.ac.uk/undergraduate/2027/degrees/a101/', msc: MSC('newcastle-medicine-a101'),
      degree: '2:1 in any subject, or a healthcare professional with 5 years\' experience', testNote: 'UCAT score alone ranks for interview.', interview: 'Multiple mini interviews and panel interviews.' }),
  ]),
  school('pears-cumbria', 'The Pears Cumbria School of Medicine', 'Pears Cumbria', 'NTH', 'Carlisle', [
    gem('Pears Cumbria', { id: 'pears-a102', name: 'MBBS Graduate Entry (A102)', nation: 'england', url: MSC('pears-cumbria-medicine-a102'), msc: MSC('pears-cumbria-medicine-a102'),
      degree: '2:1 in a bioscience or allied healthcare degree', tests: ['gamsat-uk', 'ucat-uk'], testNote: 'GAMSAT or UCAT ranks for interview.', interview: MMI, who: 'uk' }),
  ]),
  school('sheffield', 'University of Sheffield', 'Sheffield', 'NTH', 'Sheffield', [
    a100('Sheffield', { id: 'sheffield-a100', name: 'MBChB Medicine (A100)', nation: 'england', url: 'https://sheffield.ac.uk/undergraduate/courses/2027/medicine-mbchb', msc: MSC('sheffield-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry or Biology plus a second science (Biology, Chemistry, Maths, Physics or Psychology)', gcse: 'five at grade 7; Maths, English and a science at least 6', ib: '36 (HL 6 in three incl. Chemistry or Biology and a second science)',
      testNote: 'UCAT minimum 1,800 for 2027; highest scorers interviewed.', interview: 'MMI in person (home); online panel (international).',
      contextual: 'AAB through Access Sheffield; eligible applicants over the UCAT threshold go straight to interview.' }),
    gem('Sheffield', { id: 'sheffield-a101', name: 'MBChB Graduate Entry (A101)', nation: 'england', url: 'https://sheffield.ac.uk/undergraduate/courses/2027/graduate-entry-medicine-mbchb', msc: MSC('sheffield-medicine-a101'),
      degree: '2:1 in a life sciences degree, plus two or more widening participation criteria', other: 'BBB at A-level incl. Chemistry or Biology', testNote: 'UCAT minimum 1,800; highest scorers interviewed.', interview: MMI, who: 'uk' }),
  ]),
  school('sunderland', 'University of Sunderland', 'Sunderland', 'NTH', 'Sunderland', [
    a100('Sunderland', { id: 'sunderland-a100', name: 'MBChB Medicine (A100)', nation: 'england', who: 'uk', url: 'https://www.sunderland.ac.uk/study/medicine/mbchb-medicine', msc: 'https://www.medschools.ac.uk/?p=3543',
      offer: 'AAA', subjects: 'Biology or Chemistry, another designated science, and a third academic subject', gcse: 'five at grade 7; Maths, English, Biology, Chemistry and Physics at least 6', ib: '35 (HL 6, 6, 6)',
      testNote: 'UCAT in the top 8 deciles and SJT bands 1 to 3.', interview: MMI,
      contextual: 'AAB for applicants from North East and Cumbria postcodes who meet one widening participation criterion.' }),
  ]),
  school('greater-manchester', 'University of Greater Manchester', 'Greater Manchester', 'NTH', 'Bolton', [
    a100('Greater Manchester', { id: 'ugm-a100', name: 'MBChB Medicine (A100)', nation: 'england', who: 'international', url: 'https://www.bolton.ac.uk/course/mbchb-medicine-full-time-5-years-university-of-bolton/2026-27', msc: MSC('university-of-greater-manchester-medicine-a100'),
      offer: 'AAB', subjects: 'Chemistry or Biology, plus one of Biology, Chemistry, Physics or Maths', gcse: 'five at grade 6 incl. Maths, English and two sciences', ib: '34 (HL 6, 6, 6)',
      tests: ['none'], testNote: 'No admissions test.', interview: 'Online multiple mini interviews and tests.', notes: ['International students only for now.'] }),
  ]),

  // ─────────────────────────── Scotland ───────────────────────────
  school('aberdeen', 'University of Aberdeen', 'Aberdeen', 'SCO', 'Aberdeen', [
    a100('Aberdeen', { id: 'aberdeen-a100', name: 'MBChB Medicine (A100)', nation: 'scotland', url: 'https://www.abdn.ac.uk/smmsn/undergraduate/medicine/', msc: MSC('aberdeen-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry, one of Biology/Maths/Physics, and one other', highers: 'AAAAB in S5 plus BBB in S6', gcse: 'English Language and Maths grade 6', ib: '36 (HL 6, 6, 6 incl. Chemistry)',
      testNote: 'UCAT. Scottish home applicants in the top 75% of UCAT are guaranteed an interview.', interview: 'Modified MMI, December to March.',
      contextual: 'AAB incl. Chemistry for home widening participation applicants.', pathways: [gateway('Gateway2Medicine (A1A1), a 1-year course.')] }),
  ]),
  school('dundee', 'University of Dundee', 'Dundee', 'SCO', 'Dundee', [
    a100('Dundee', { id: 'dundee-a100', name: 'MBChB Medicine (A100)', nation: 'scotland', url: 'https://www.dundee.ac.uk/undergraduate/medicine', msc: MSC('dundee-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry or Biology plus another science (Maths counts), one sitting', highers: 'AAABB', ib: '37 (HL 6, 6, 6)',
      testNote: 'UCAT; no cut-off score.', interview: MMI, contextual: 'ABB at A-level or AABBB in Highers.', pathways: [gateway('Gateway to Medicine (A104), 1 year.')] }),
  ]),
  school('edinburgh', 'University of Edinburgh', 'Edinburgh', 'SCO', 'Edinburgh', [
    a100('Edinburgh', { id: 'edinburgh-a100', name: 'MBChB Medicine (A100)', length: '6 years (includes an honours year)', nation: 'scotland', url: 'https://study.ed.ac.uk/programmes/undergraduate/2026/354-mbchb-medicine-6-year-programme', msc: MSC('edinburgh-mbchb-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry plus one of Biology, Maths or Physics', highers: 'AAAAB by end of S5 plus BB at Advanced Higher', gcse: 'Biology, Chemistry, English and Maths at A/7', ib: '38 (HL 666 incl. Chemistry and another science)',
      testNote: 'UCAT.', interview: 'Multi-station assessment.', contextual: 'Home applicants only, flagged by postcode, school, care experience or access programmes.',
      costs: ['Scottish students £1,820 a year (usually paid by SAAS). Rest of UK £10,050. International £59,700 (2027/28).', UCAS_MED.fee] }),
  ]),
  school('glasgow', 'University of Glasgow', 'Glasgow', 'SCO', 'Glasgow', [
    a100('Glasgow', { id: 'glasgow-a100', name: 'MBChB Medicine (A100)', nation: 'scotland', url: 'https://www.gla.ac.uk/undergraduate/degrees/medicine/', msc: MSC('glasgow-medicine-a100'),
      offer: 'AAA', subjects: 'Chemistry plus one of Biology, Physics or Maths (international: Chemistry, Biology and one of Physics/Maths)', highers: 'AAAAB in S5 plus BB at Advanced Higher', gcse: 'English grade 6/B; Biology 6/B if not at A-level', ib: '38 (HL 6, 6, 6 incl. Chemistry and Biology)',
      testNote: 'UCAT (graduates too).', interview: 'Online panel interview.', contextual: 'AAABB or AAAAC in S5 plus BC at Advanced Higher.',
      pathways: [gateway('Gateway to Medical Studies (A900), 1 year.')] }),
  ]),
  school('st-andrews', 'University of St Andrews', 'St Andrews', 'SCO', 'St Andrews', [
    a100('St Andrews', { id: 'standrews-a100', name: 'BSc then MBChB Medicine (A100)', length: '6 years (3 at St Andrews, 3 at a partner school)', nation: 'scotland', url: 'https://www.st-andrews.ac.uk/subjects/medicine/medicine-bsc-a100/', msc: MSC('st-andrews-medicine-a100'),
      offer: 'AAA (minimum AAB)', subjects: 'Chemistry plus one of Biology, Maths or Physics', highers: 'AAAAB in S5 plus BBB in S6 (minimum AAABB plus BB)', gcse: 'five at A/7', ib: '38 (minimum 36), HL Chemistry and Biology/Maths/Physics',
      testNote: 'UCAT ranks applicants for interview after an academic screen.', interview: 'Interview (in person for Scottish-funded applicants, online for others).',
      notes: ['Clinical years at Aberdeen, Dundee, Edinburgh, Glasgow, Manchester or London depending on your route.'],
      pathways: [{ kind: 'other', name: 'ScotCOM (A10C)', detail: '5-year Scottish Community Orientated Medicine route.' }, gateway('Gateway to Medicine (LQV9), 1 year.')] }),
    gem('St Andrews', { id: 'scotgem-a101', name: 'ScotGEM Graduate Entry (A101), with Dundee', nation: 'scotland', url: MSC('scotgem-a101'), msc: MSC('scotgem-a101'),
      degree: 'First or 2:1 in any subject', other: 'Chemistry or Biology at A-level (A/B), Higher or IB HL 5; GCSE Maths 5', tests: ['gamsat-uk'], testNote: 'GAMSAT ranks for interview.', interview: 'Multiple mini interviews in person.', who: 'uk',
      notes: ['Based in St Andrews, the Highlands and Dumfries and Galloway, with a focus on rural and remote general practice.'] }),
  ]),

  // ──────────────────────────── Wales ────────────────────────────
  school('bangor', 'Bangor University (North Wales Medical School)', 'Bangor', 'WAL', 'Bangor', [
    a100('Bangor', { id: 'bangor-a100', name: 'BMBS Medicine (A100)', nation: 'wales', who: 'uk', url: MSC('bangor-medicine-a100'), msc: MSC('bangor-medicine-a100'),
      offer: 'AAA', subjects: 'Biology plus one of Chemistry, Physics, Economics or Maths (sciences at A, practicals passed)', gcse: 'English or Welsh, Maths and science at grade 6/B, plus four others at 6/B', ib: '36 (HL 6 in Biology and Chemistry)',
      testNote: 'UCAT, sat before you apply. No minimum, but scores are used.', interview: MMI,
      contextual: 'AAB for applicants from low-participation areas, Welsh first-language speakers, or meeting UCAS contextual criteria.' }),
    gem('Bangor', { id: 'bangor-a101', name: 'BMBS Graduate Entry (A101)', nation: 'wales', url: MSC('bangor-medicine-a101'), msc: MSC('bangor-medicine-a101'),
      degree: '2:1 in a recognised feeder degree (e.g. Bangor Medical Sciences, Cardiff Biomedical Sciences)', other: 'A-levels BBB/ABC incl. Biology and Chemistry', testNote: 'UCAT within a year of applying; used for interviews.', interview: MMI, who: 'uk' }),
  ]),
  school('cardiff', 'Cardiff University', 'Cardiff', 'WAL', 'Cardiff', [
    a100('Cardiff', { id: 'cardiff-a100', name: 'MBBCh Medicine (A100)', nation: 'wales', url: 'https://www.cardiff.ac.uk/study/undergraduate/courses/course/medicine-mbbch', msc: MSC('cardiff-medicine-a100'),
      offer: 'AAA', subjects: 'Biology or Chemistry plus a second science (Biology, Chemistry, Maths, Physics or Psychology)', gcse: 'eight: English 6/B, science AA/77, Maths 6/B, four others 6/B', ib: '36 (HL 6 in Biology or Chemistry and a second science)', highers: 'AAAAB plus BB at Advanced Higher',
      testNote: 'UCAT in the year you apply; scores banded into deciles that earn points.', interview: MMI,
      contextual: 'Extra consideration for contextual applicants; guaranteed interview for Step Up, Doctoriaid Yfory and Sutton Trust participants.' }),
    gem('Cardiff', { id: 'cardiff-a101', name: 'MBBCh Graduate Entry (A101)', nation: 'wales', url: 'https://www.cardiff.ac.uk/study/undergraduate/courses/course/medicine-graduate-entry-mbbch', msc: MSC('cardiff-medicine-a101'),
      degree: 'First or 2:1 from a feeder degree (Cardiff, Bangor or South Wales biomedical/medical pharmacology)', other: 'A-levels BBB/ABC incl. Biology or Chemistry and a second science', testNote: 'UCAT.', interview: MMI, who: 'uk' }),
  ]),
  school('swansea', 'Swansea University', 'Swansea', 'WAL', 'Swansea', [
    gem('Swansea', { id: 'swansea-a101', name: 'MB BCh Graduate Entry Medicine (A101)', nation: 'wales', url: MSC('swansea-medicine-a101'), msc: MSC('swansea-medicine-a101'),
      degree: '2:1 in any subject (or 2:2 plus a higher degree)', other: 'GCSE English Language and Maths grade C/4', tests: ['ucat-uk', 'gamsat-uk'], testNote: 'UCAT, GAMSAT or MCAT, used to rank for interview.', interview: 'Traditional panel interviews.' }),
  ]),

  // ─────────────────────── Northern Ireland ───────────────────────
  school('qub', 'Queen\'s University Belfast', 'Queen\'s Belfast', 'NIR', 'Belfast', [
    a100('Queen\'s Belfast', { id: 'qub-a100', name: 'MB BCh BAO Medicine (A100)', nation: 'ni', url: 'https://www.medschools.ac.uk/?p=3597', msc: 'https://www.medschools.ac.uk/?p=3597',
      offer: 'AAA plus A in a 4th AS, or A*AA', subjects: 'Chemistry plus one of Biology, Maths or Physics (A*AA routes need Chemistry and Biology, or Chemistry and Maths/Physics plus AS Biology B)', gcse: 'Maths and English Language C/4; Physics C/4 or Double Award if not at AS/A-level',
      testNote: 'UCAT, used in selection before interview.', interview: MMI }),
  ]),
  school('ulster', 'Ulster University', 'Ulster', 'NIR', 'Derry~Londonderry', [
    gem('Ulster', { id: 'ulster-a101', name: 'MBBS Graduate Entry (A101)', nation: 'ni', url: 'https://www.ulster.ac.uk/courses/202728/medicine-45586', msc: MSC('ulster-medicine-a101'),
      degree: '2:1 in any subject, or a master\'s at 60%', other: 'GCSE English and Maths grade C/4', tests: ['gamsat-uk'], testNote: 'GAMSAT average of at least 50; interview threshold set each year (interviewees averaged 59 from 2020 to 2025).', interview: 'Online multiple mini interview.' }),
  ]),
];

export const UK_SCHOOLS: School[] = [
  ...UK_MED_SCHOOLS.map((sc) => (DENTAL_UK[sc.id] ? { ...sc, programs: [...sc.programs, ...DENTAL_UK[sc.id]] } : sc)),
  ...DENTAL_ONLY_UK,
];
