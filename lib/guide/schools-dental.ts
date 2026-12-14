// Dentistry and oral health programs for the Pathway Planner (AU and NZ).
// Kept apart from the medicine data so each can be updated alone; schools.ts
// merges these into the matching school by id.
// Researched 14 Dec 2026 from official university, admissions-centre and UCAT pages.
// HOW TO UPDATE: edit the program, bump lastChecked, keep a source for every number.
import type { Program, Step } from './types';
import { CSP_DENTAL_2027, CSP_SOURCE } from './shared';

const CHECKED = '2026-12-14';

const interviewPrep: Step = { label: 'Prepare for the interview', detail: 'Practise timed dentistry stations out loud: why dentistry, ethics, communication and teamwork.' };
const acceptOffer: Step = { label: 'Accept your offer by the deadline', detail: 'Offers lapse if you miss the acceptance date.' };

const UCAT_ANZ_UNIS = { label: 'UCAT ANZ: universities and courses', url: 'https://www.ucat.edu.au/ucat-anz/universities/' };

/** School id → dentistry / oral health programs to add to that school. */
export const DENTAL_PROGRAMS_AUNZ: Record<string, Program[]> = {
  // ───────────────────────────── NSW ─────────────────────────────
  csu: [{
    id: 'csu-bdentsc',
    course: 'dentistry',
    name: 'Bachelor of Dental Science',
    entry: 'undergrad', timing: 'school', length: '5 years', campus: 'Orange, with rural clinical placements',
    tests: ['ucat'],
    testNote: 'Domestic applicants need a UCAT ANZ overall percentile of at least 50 to be considered for interview. ATAR may separate tied UCAT scores.',
    interview: 'Panel interview, late November to early December. Assesses interest in rural and regional Australia and oral health inequalities, communication, manual dexterity and spatial sense, teamwork and community involvement.',
    prerequisites: ['None listed by UAC. Check the CSU course page.'],
    selection: 'UCAT decides interview invitations; offers use the interview and academic merit.',
    applyVia: ['uac'],
    applyNote: 'UAC course code 214738. Rural or remote and Aboriginal and Torres Strait Islander applicants also submit the CSU supplementary form.',
    cycle: 2026,
    keyDates: [
      { id: 'apply', label: 'UAC application closes (earlier than most courses)', month: 9, day: 13, yearOffset: 0, kind: 'apply' },
      { id: 'invite', label: 'Interview invitations', month: 10, yearOffset: 0, kind: 'interview', approx: true },
      { id: 'interview', label: 'Panel interviews', month: 11, yearOffset: 0, kind: 'interview', approx: true },
      { id: 'offer', label: 'Offers (December Round 2)', month: 12, yearOffset: 0, kind: 'offer', approx: true },
    ],
    steps: [
      { label: 'Add CSU Dental Science (214738) to your UAC preferences', dateId: 'apply' },
      { label: 'Rural or First Nations applicants: upload the CSU supplementary form', dateId: 'apply' },
      interviewPrep, acceptOffer,
    ],
    costs: [CSP_DENTAL_2027],
    pathways: [
      { kind: 'rural', name: 'Rural and remote applicants', detail: 'Supplementary form required. The course is built around rural and regional practice.' },
      { kind: 'indigenous', name: 'Aboriginal and Torres Strait Islander applicants', detail: 'Supplementary form required.' },
    ],
    sources: [
      { label: 'UAC: medicine, dentistry and vet key dates', url: 'https://uac.edu.au/current-applicants/undergraduate-applications-and-offers/medicine-key-dates' },
      { label: 'Charles Sturt: Bachelor of Dental Science', url: 'https://study.csu.edu.au/courses/dentistry-oral-health/bachelor-dental-science' },
      UCAT_ANZ_UNIS, CSP_SOURCE,
    ],
    lastChecked: CHECKED,
  }],

  // ───────────────────────────── QLD ─────────────────────────────
  uq: [{
    id: 'uq-bdsc',
    course: 'dentistry',
    name: 'Bachelor of Dental Science (Honours)',
    entry: 'undergrad', timing: 'school', length: '5 years', campus: 'Brisbane (Herston)',
    tests: ['ucat'],
    testNote: 'UCAT ANZ from the year you apply. Not needed for the Aboriginal and Torres Strait Islander Admissions Scheme.',
    interview: 'No interview listed for this program.',
    atar: { min: 99, note: 'Minimum ATAR 99.00 (or equivalent).', typical: 'Lowest adjusted offer for 2026 entry was ATAR 99 (IB 43.25).' },
    prerequisites: ['General English (Units 3 and 4, C)', 'Chemistry (Units 3 and 4, C). Biology recommended.'],
    selection: 'ATAR threshold first, then ranked on UCAT ANZ.',
    applyVia: ['qtac'],
    applyNote: 'QTAC course code 712002.',
    cycle: 2026,
    keyDates: [
      { id: 'apply', label: 'QTAC application closes', month: 9, day: 30, yearOffset: 0, kind: 'apply', approx: true },
      { id: 'offer', label: 'Offers (January)', month: 1, yearOffset: 1, kind: 'offer', approx: true },
      { id: 'start', label: 'Semester 1 starts', month: 2, day: 22, yearOffset: 1, kind: 'start' },
    ],
    steps: [{ label: 'Add UQ Dental Science (712002) to your QTAC preferences', dateId: 'apply' }, acceptOffer],
    costs: [CSP_DENTAL_2027],
    pathways: [{ kind: 'indigenous', name: 'Aboriginal and Torres Strait Islander Admissions Scheme', detail: 'No UCAT required; separate application form.' }],
    sources: [
      { label: 'UQ: Bachelor of Dental Science (Honours) 2027', url: 'https://study.uq.edu.au/study-options/programs/bachelor-dental-science-honours-2367?year=2027' },
      UCAT_ANZ_UNIS, CSP_SOURCE,
    ],
    lastChecked: CHECKED,
  }],
  griffith: [{
    id: 'griffith-bdhs-mdent',
    course: 'dentistry',
    name: 'Bachelor of Dental Health Science, then Master of Dentistry',
    entry: 'provisional', timing: 'school', length: '3-year bachelor\'s, then the Master of Dentistry', campus: 'Gold Coast',
    tests: ['ucat'],
    testNote: 'UCAT ANZ is compulsory. Interview offers are based on the UCAT total score.',
    interview: 'GUDAP: a recorded online interview (scenario, then questions) of about 1 hour, done in a window from 23 to 27 November. About 300 are interviewed.',
    prerequisites: ['Assumed: English (Units 3 and 4, C)', 'Assumed: one of Biology, Chemistry, Physics or Mathematical Methods (Units 3 and 4, C)'],
    selection: 'UCAT total decides GUDAP invitations. Griffith Guaranteed Admission does not apply.',
    applyVia: ['qtac'],
    applyNote: 'QTAC course code 233812. Signed confidentiality agreement and photo ID due before the interview.',
    cycle: 2026,
    keyDates: [
      { id: 'apply', label: 'QTAC application closes', month: 9, day: 30, yearOffset: 0, kind: 'apply' },
      { id: 'docs', label: 'GUDAP confidentiality agreement and ID due', month: 10, day: 21, yearOffset: 0, kind: 'docs' },
      { id: 'interview', label: 'GUDAP online interview window (23 to 27 Nov)', month: 11, day: 23, yearOffset: 0, kind: 'interview' },
      { id: 'offer', label: 'QTAC offer round', month: 1, day: 14, yearOffset: 1, kind: 'offer' },
    ],
    steps: [
      { label: 'Add Griffith Dental Health Science (233812) to your QTAC preferences', dateId: 'apply' },
      { label: 'Return the GUDAP confidentiality agreement and photo ID', dateId: 'docs' },
      interviewPrep, acceptOffer,
    ],
    costs: [CSP_DENTAL_2027],
    pathways: [
      { kind: 'indigenous', name: 'First Peoples Health Pathway', detail: 'Preference the course by 30 September.' },
      { kind: 'rural', name: 'Rural priority places', detail: 'Griffith sets aside priority places for rural students in medicine and dentistry.' },
    ],
    notes: ['Dental Hygiene and Dental Technology degrees are not pathways into this program.'],
    sources: [
      { label: 'QTAC: Bachelor of Dental Health Science', url: 'https://www.qtac.edu.au/courses/listing/bachelor-of-dental-health-science-233812/' },
      { label: 'Griffith: dental interviews (GUDAP)', url: 'https://griffith.edu.au/apply/undergraduate-study/dental-interviews' },
      { label: 'Griffith: rural priority places', url: 'https://www.griffith.edu.au/rural-priority' },
      UCAT_ANZ_UNIS, CSP_SOURCE,
    ],
    lastChecked: CHECKED,
  }],

  // ───────────────────────────── SA ─────────────────────────────
  adelaide: [
    {
      id: 'adelaide-bds',
      course: 'dentistry',
      name: 'Bachelor of Dental Surgery',
      entry: 'undergrad', timing: 'school', length: '5 years',
      tests: ['ucat'],
      testNote: 'UCAT ANZ ranks applicants for interview: Verbal Reasoning, Decision Making and Quantitative Reasoning count equally; Situational Judgement only breaks ties. Not needed for the Aboriginal and Torres Strait Islander pathway.',
      interview: 'Multiple Mini Interview over Zoom: at least six 10-minute stations, one interviewer each. About 300 invited.',
      atar: { min: 90, note: 'Adjusted ATAR-equivalent selection rank 90.00 or higher.', typical: 'The university says the rank actually needed is typically much higher.' },
      prerequisites: [
        'One of SACE Stage 2 Chemistry, Mathematical Methods, Specialist Mathematics or Physics (or equivalent)',
        'Plus one of SACE Stage 2 Biology, Earth and Environmental Science, Chemistry or Physics (or equivalent)',
      ],
      selection: 'Offers: UCAT 20%, interview 40%, academic score 40%.',
      applyVia: ['satac'],
      applyNote: 'SATAC code ABP116.',
      cycle: 2026,
      keyDates: [
        { id: 'apply-open', label: 'SATAC applications open', month: 8, day: 3, yearOffset: 0, kind: 'apply' },
        { id: 'apply', label: 'SATAC applications close', month: 9, day: 30, yearOffset: 0, kind: 'apply' },
        { id: 'invite', label: 'Interview eligibility emails; booking opens (closes 29 Oct)', month: 10, day: 22, yearOffset: 0, kind: 'interview' },
        { id: 'interview', label: 'MMIs (late November to December)', month: 11, yearOffset: 0, kind: 'interview', approx: true },
        { id: 'offer', label: 'SATAC offers', month: 1, yearOffset: 1, kind: 'offer', approx: true },
      ],
      steps: [
        { label: 'Apply through SATAC (ABP116)', dateId: 'apply' },
        { label: 'Book your MMI time as soon as the eligibility email arrives', dateId: 'invite' },
        interviewPrep, acceptOffer,
      ],
      costs: [CSP_DENTAL_2027],
      places: 'About 300 applicants are interviewed.',
      pathways: [
        { kind: 'rural', name: 'Rural background', detail: 'About four places. Five consecutive or ten cumulative years in an MMM 2–7 area. UCAT still required.' },
        { kind: 'indigenous', name: 'Aboriginal and Torres Strait Islander pathway', detail: 'No UCAT; a 20-minute panel interview. Statutory declaration within five working days of applying.' },
      ],
      sources: [
        { label: 'Adelaide University: Bachelor of Dental Surgery 2027', url: 'https://adelaide.edu.au/study/degrees/2027/bachelor-of-dental-surgery/dom/?student=future' },
        UCAT_ANZ_UNIS, CSP_SOURCE,
      ],
      lastChecked: CHECKED,
    },
    {
      id: 'adelaide-boh',
      course: 'oral-health',
      name: 'Bachelor of Oral Health',
      entry: 'undergrad', timing: 'school', length: '3 years',
      tests: ['ucat'],
      testNote: 'UCAT ANZ decides interview invitations. Not needed for the Aboriginal and Torres Strait Islander pathway.',
      interview: 'Multiple Mini Interview over Zoom: at least six 10-minute stations. About 90 invited, at least half of school-leaver interviewees from South Australia.',
      atar: { min: 70, note: 'Adjusted ATAR-equivalent selection rank 70.00 or higher.' },
      prerequisites: ['Any 20-credit SACE Stage 2 subject from Mathematics or Sciences'],
      selection: 'Offers: UCAT 20%, interview 40%, academic score 40%.',
      applyVia: ['satac'],
      applyNote: 'SATAC code ABP126. Leads to registration as an oral health therapist (dental hygiene and dental therapy), not a dentist.',
      cycle: 2026,
      keyDates: [
        { id: 'apply-open', label: 'SATAC applications open', month: 8, day: 3, yearOffset: 0, kind: 'apply' },
        { id: 'apply', label: 'SATAC applications close', month: 9, day: 30, yearOffset: 0, kind: 'apply' },
        { id: 'invite', label: 'Interview eligibility emails; booking opens (closes 29 Oct)', month: 10, day: 22, yearOffset: 0, kind: 'interview' },
        { id: 'interview', label: 'MMIs (late November to December)', month: 11, yearOffset: 0, kind: 'interview', approx: true },
        { id: 'offer', label: 'SATAC offers', month: 1, yearOffset: 1, kind: 'offer', approx: true },
      ],
      steps: [{ label: 'Apply through SATAC (ABP126)', dateId: 'apply' }, interviewPrep, acceptOffer],
      costs: ['Commonwealth supported place: 2027 student contribution A$14,046 a year (Band 3, same as dentistry).'],
      places: 'About 90 applicants are interviewed.',
      pathways: [{ kind: 'indigenous', name: 'Aboriginal and Torres Strait Islander pathway', detail: 'Reserved places; no UCAT; panel interview.' }],
      sources: [
        { label: 'Adelaide University: Bachelor of Oral Health', url: 'https://adelaide.edu.au/study/degrees/bachelor-of-oral-health/dom/' },
        UCAT_ANZ_UNIS, CSP_SOURCE,
      ],
      lastChecked: CHECKED,
    },
  ],

  // ───────────────────────────── WA ─────────────────────────────
  uwa: [{
    id: 'uwa-dmd-assured',
    course: 'dentistry',
    name: 'Dental Medicine via Biomedicine (Specialised): assured place in the Doctor of Dental Medicine',
    entry: 'provisional', timing: 'school', length: '3-year Bachelor of Biomedicine (Specialised), then the DMD',
    tests: ['ucat'],
    testNote: 'UCAT ANZ in the year you apply. No set minimum; the cut-off comes from ranking within each quota.',
    interview: 'Multiple Mini Interview: 8 stations, 2 minutes to read and 5 minutes to answer each. Planned 30 November to 11 December.',
    atar: { min: 98, note: 'Minimum ATAR 98 (rural, Broadway and high academic achievers); 90 for the Indigenous school-leaver pathway.' },
    prerequisites: ['Chemistry and Mathematics Applications (or higher) recommended; they can be taken as Level 1 units at UWA.', 'English competency.'],
    selection: 'ATAR 30%, interview 50%, UCAT 20% (rural applicants ranked differently). You must complete the Integrated Dental Sciences major to keep your DMD place.',
    applyVia: ['tisc'],
    applyNote: 'Apply through TISC for "UWA Dental Medicine via Biomedicine (Specialised)".',
    cycle: 2026,
    keyDates: [
      { id: 'apply', label: 'TISC applications close', month: 9, day: 30, yearOffset: 0, kind: 'apply', approx: true },
      { id: 'interview', label: 'MMIs (30 Nov to 11 Dec)', month: 11, day: 30, yearOffset: 0, kind: 'interview' },
      { id: 'offer', label: 'TISC offers', month: 1, yearOffset: 1, kind: 'offer', approx: true },
    ],
    steps: [{ label: 'Apply through TISC for Dental Medicine via Biomedicine (Specialised)', dateId: 'apply' }, interviewPrep, acceptOffer],
    costs: [CSP_DENTAL_2027],
    pathways: [
      { kind: 'rural', name: 'Rural quota', detail: 'Minimum ATAR 98; ranked differently from other applicants.' },
      { kind: 'indigenous', name: 'Indigenous school-leaver pathway', detail: 'Minimum ATAR 90.' },
    ],
    notes: ['Offers can be deferred for one year.'],
    sources: [
      { label: 'UWA: Integrated Dental Sciences (school-leaver route)', url: 'https://www.uwa.edu.au/study/courses/integrated-dental-sciences' },
      { label: 'UWA: Doctor of Dental Medicine', url: 'https://www.uwa.edu.au/study/courses/doctor-of-dental-medicine' },
      UCAT_ANZ_UNIS, CSP_SOURCE,
    ],
    lastChecked: CHECKED,
  }],

  // ───────────────────────────── NZ ─────────────────────────────
  otago: [{
    id: 'otago-bds',
    course: 'dentistry',
    name: 'Bachelor of Dental Surgery (BDS) via Health Sciences First Year',
    entry: 'undergrad', timing: 'first-year', length: '5 years (HSFY + 4 years BDS)', campus: 'Dunedin',
    tests: ['none'],
    testNote: 'No UCAT for dentistry. If you also apply for Otago Medicine, you still need the UCAT for that.',
    interview: 'Zoom interview in late September or early October for about 350 applicants across all categories. Assesses motivation, decision-making and communication; pass or fail, not weighted further.',
    grades: 'Average 65%+ across your best seven HSFY papers (plus any eighth), no prescribed paper below 60%. Pass the HSFY English Diagnostic or ENGL 128.',
    prerequisites: ['University Entrance (NCEA) to enrol in HSFY at Otago.', 'All seven required HSFY papers at Otago in one year, not done before.'],
    selection: 'Ranked on academic score within each category after the interview. About 70% of places go to HSFY applicants.',
    applyVia: ['otago'],
    cycle: 2026,
    keyDates: [
      { id: 'apply-open', label: 'Otago BDS applications open', month: 7, day: 1, yearOffset: 0, kind: 'apply' },
      { id: 'apply', label: 'Otago BDS applications close', month: 8, day: 13, yearOffset: 0, kind: 'apply' },
      { id: 'interview', label: 'Zoom interviews (late Sep to early Oct)', month: 9, yearOffset: 0, kind: 'interview', approx: true },
      { id: 'offer', label: 'Outcomes by', month: 12, day: 18, yearOffset: 0, kind: 'offer' },
      { id: 'start', label: 'Second-year dentistry begins', month: 2, yearOffset: 1, kind: 'start', approx: true },
    ],
    steps: [
      { label: 'In your final school year: apply to Otago for Health Sciences First Year' },
      { label: 'Apply for BDS in eVision (tick any equity groups that apply)', dateId: 'apply' },
      { label: 'Māori, Pacific, socioeconomic or refugee applicants: write your supporting statement', templateId: 'equity-statement' },
      interviewPrep, acceptOffer,
    ],
    costs: ['BDS: NZ$20,710 a year (domestic).'],
    places: 'Up to 60 domestic places across all categories.',
    pathways: [
      { kind: 'indigenous', name: 'Māori equity group', detail: 'Verified ancestry and a supporting statement.' },
      { kind: 'equity', name: 'Pacific (NZRIPO), refugee and socioeconomic groups', detail: 'Supporting statement; Pacific applicants also need a community endorsement.' },
      { kind: 'rural', name: 'NZ Rural Origins', detail: 'Four years of rural schooling or residence (GCH Rural 1–3).' },
      { kind: 'other', name: 'Graduate and Alternative categories', detail: 'Graduate: NZ degree within three years, weighted GPA 5+. Alternative: CV, three referees and a one-page statement; documents due 20 August. Both need the HSFY papers or equivalents.' },
    ],
    sources: [
      { label: 'Otago: Dentistry admissions', url: 'https://www.otago.ac.nz/healthsciences/students/professional/dentistry/index.html' },
      { label: 'Otago: domestic fees', url: 'https://www.otago.ac.nz/study/fees/domestic-tuition-fees' },
    ],
    lastChecked: CHECKED,
  }],
};
