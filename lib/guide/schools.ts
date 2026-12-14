// Medicine Entry Guide data: Australian and New Zealand medical schools
// (UK schools live in schools-uk.ts and are appended to SCHOOLS).
// Researched from official university, admissions-centre and test-body pages.
// HOW TO UPDATE: edit the program, bump its lastChecked, keep a source for every
// number. Dates are for the `cycle` year (the year the student applies); the
// planner shifts them to later years and labels them as estimates.
import type { Program, School, Step } from './types';
import { CSP_MEDICINE_2027, GEMSAS_DATES } from './shared';
import { UK_SCHOOLS } from './schools-uk';
import { DENTAL_PROGRAMS_AUNZ } from './schools-dental';

const CHECKED = '2026-12-13';

const interviewPrep: Step = { label: 'Prepare for the interview', detail: 'Practise timed stations out loud and build a bank of your own stories.' };
const acceptOffer: Step = { label: 'Accept your offer by the deadline', detail: 'Offers lapse if you miss the acceptance date.' };

/** Common shape for a GEMSAS graduate-entry MD. */
function gemsasMd(p: Partial<Program> & Pick<Program, 'id' | 'interview' | 'sources'>): Program {
  return {
    name: 'Doctor of Medicine (graduate entry)',
    entry: 'graduate',
    timing: 'graduate',
    length: '4 years',
    tests: ['gamsat'],
    prerequisites: ['A completed bachelor\'s degree (or in its final year)'],
    applyVia: ['gemsas'],
    cycle: 2026,
    keyDates: GEMSAS_DATES.keyDates,
    steps: [
      { label: 'Read the GEMSAS Guide when it is released (late March)' },
      { label: 'Submit your GEMSAS application and pay the fee', dateId: 'gemsas-close' },
      interviewPrep,
      acceptOffer,
    ],
    costs: [CSP_MEDICINE_2027, GEMSAS_DATES.fee],
    pathways: [],
    lastChecked: CHECKED,
    ...p,
  } as Program;
}

const AUNZ_SCHOOLS: School[] = [
  // ───────────────────────────── NSW ─────────────────────────────
  {
    id: 'unsw', name: 'UNSW Sydney', short: 'UNSW', country: 'AU', region: 'NSW', city: 'Sydney (Kensington)',
    programs: [{
      id: 'unsw-bmed-md',
      name: 'Bachelor of Medical Studies / Doctor of Medicine',
      entry: 'undergrad', timing: 'school', length: '6 years',
      tests: ['ucat'],
      testNote: 'UCAT needed at or above the 50th percentile to progress. Situational Judgement is not counted.',
      interview: 'Structured interview with two interviewers, face to face at Kensington. About 500 local interview places.',
      atar: { min: 96, note: 'Minimum 96.00 to be considered. 91.00 for the Rural Entry Admission Pathway.' },
      prerequisites: ['None listed on the selection page. Check the UNSW Handbook for assumed knowledge.'],
      selection: 'ATAR and UCAT are combined (not averaged) to decide interviews; you must do well on both.',
      applyVia: ['uac', 'unsw'],
      applyNote: 'Add the course (428000) in UAC and complete the UNSW Medicine Application through your UAC preference.',
      cycle: 2026,
      keyDates: [
        { id: 'apply', label: 'UAC preference + UNSW Medicine Application due', month: 9, day: 30, yearOffset: 0, kind: 'apply' },
        { id: 'interview-rural', label: 'Interviews for rural applicants', month: 11, yearOffset: 0, kind: 'interview', approx: true },
        { id: 'interview', label: 'Interviews (if ATAR finalised by 14 Dec)', month: 12, day: 17, yearOffset: 0, kind: 'interview' },
        { id: 'interview-jan', label: 'Later interview round', month: 1, day: 12, yearOffset: 1, kind: 'interview' },
        { id: 'offer', label: 'January Round 1 offers', month: 1, day: 8, yearOffset: 1, kind: 'offer' },
      ],
      steps: [
        { label: 'Add UNSW Medicine (428000) to your UAC preferences', dateId: 'apply' },
        { label: 'Complete the UNSW Medicine Application via UAC', dateId: 'apply' },
        { label: 'Rural applicants: apply for the Rural Entry Admission Pathway', dateId: 'apply', templateId: 'rural-statement' },
        interviewPrep, acceptOffer,
      ],
      costs: [CSP_MEDICINE_2027],
      places: 'About 500 local applicants are interviewed each year.',
      pathways: [
        { kind: 'rural', name: 'Rural Entry Admission Pathway', detail: 'Minimum ATAR 91.00; closes 30 September; rural interviews in November.' },
        { kind: 'indigenous', name: 'Special entry schemes', detail: 'UNSW runs special entry schemes; see the UNSW Medicine special entry page.' },
      ],
      sources: [
        { label: 'UNSW: selection for interview', url: 'https://med.unsw.edu.au/study-us/undergraduate/bachelor-degrees/bachelor-medical-studiesdoctor-medicine/how-apply/local-applicants/selection-interview' },
        { label: 'UAC: medicine key dates', url: 'https://uac.edu.au/current-applicants/undergraduate-applications-and-offers/medicine-key-dates' },
        { label: 'UNSW: special entry schemes', url: 'https://med.unsw.edu.au/study-us/undergraduate/bachelor-degrees/bachelor-medical-studiesdoctor-medicine/how-apply/local-applicants/special-entry-schemes' },
      ],
      lastChecked: CHECKED,
    }],
  },
  {
    id: 'jmp', name: 'University of Newcastle / University of New England (Joint Medical Program)', short: 'Newcastle/UNE JMP', country: 'AU', region: 'NSW', city: 'Newcastle, Armidale, Central Coast',
    programs: [{
      id: 'jmp-bmedsci-md',
      name: 'Bachelor of Medical Science and Doctor of Medicine (Joint Medical Program)',
      entry: 'undergrad', timing: 'school', length: '5 years',
      tests: ['ucat'],
      interview: 'Multiple Mini Interview (MMI).',
      atar: { min: 94.3, note: 'Minimum 94.30. 85.00 for applicants from a rural or remote high school (Rural Bonus Scheme).' },
      prerequisites: ['None listed. Check the JMP prospectus.'],
      applyVia: ['uac', 'jmp'],
      applyNote: 'Two parts: a UAC preference (785000) and a separate direct JMP application.',
      cycle: 2026,
      keyDates: [
        { id: 'jmp-direct', label: 'JMP direct application due (and UAC for Aboriginal and Torres Strait Islander applicants)', month: 9, day: 30, yearOffset: 0, kind: 'apply' },
        { id: 'uac', label: 'UAC preference deadline (all other applicants)', month: 12, day: 1, yearOffset: 0, kind: 'apply' },
        { id: 'invite', label: 'Interview invitations', month: 11, yearOffset: 0, kind: 'interview', approx: true },
        { id: 'interview', label: 'MMIs (30 Nov to 11 Dec)', month: 11, day: 30, yearOffset: 0, kind: 'interview' },
        { id: 'offer', label: 'Offers (January Round 1)', month: 1, yearOffset: 1, kind: 'offer', approx: true },
      ],
      steps: [
        { label: 'Submit the direct JMP application (forms from August)', dateId: 'jmp-direct' },
        { label: 'Add the JMP (785000) to your UAC preferences', dateId: 'uac' },
        interviewPrep, acceptOffer,
      ],
      costs: [CSP_MEDICINE_2027],
      pathways: [
        { kind: 'indigenous', name: 'Miroma Bunbilla', detail: 'Pathway for Aboriginal and Torres Strait Islander applicants, with assessments 30 Nov to 4 Dec and December Round 2 offers.' },
        { kind: 'rural', name: 'Rural Bonus Scheme', detail: 'Minimum ATAR 85 for rural or remote high school applicants.' },
      ],
      sources: [
        { label: 'JMP: academic eligibility', url: 'https://www.newcastle.edu.au/joint-medical-program/selection-process/academic-eligibility' },
        { label: 'UAC: medicine key dates', url: 'https://uac.edu.au/current-applicants/undergraduate-applications-and-offers/medicine-key-dates' },
        { label: 'JMP: Aboriginal and Torres Strait Islander applicants', url: 'https://www.newcastle.edu.au/joint-medical-program/aboriginal-and-torres-strait-islander-students' },
      ],
      lastChecked: CHECKED,
    }],
  },
  {
    id: 'wsu', name: 'Western Sydney University', short: 'Western Sydney', country: 'AU', region: 'NSW', city: 'Campbelltown',
    programs: [{
      id: 'wsu-bclinsci-md',
      name: 'Bachelor of Clinical Science (Medicine) / Doctor of Medicine',
      entry: 'undergrad', timing: 'school', length: '5 years',
      tests: ['ucat'],
      testNote: 'UCAT threshold is not published and is set each year; Greater Western Sydney applicants may have a lower one.',
      interview: 'Multiple Mini Interview (MMI). Invitations by mid October.',
      atar: { min: 95.5, note: '95.50 standard; 93.50 for Greater Western Sydney residents (5+ years in a GWS postcode); 91.50 for the Rural Entry Admission Scheme.' },
      prerequisites: ['None listed. A Senior First Aid course must be done by the end of Semester 1, Year 1.'],
      applyVia: ['uac'],
      cycle: 2026,
      keyDates: [
        { id: 'apply', label: 'UAC preference deadline', month: 9, day: 30, yearOffset: 0, kind: 'apply' },
        { id: 'invite', label: 'Interview invitations', month: 10, yearOffset: 0, kind: 'interview', approx: true },
        { id: 'interview', label: 'MMIs', month: 11, yearOffset: 0, kind: 'interview', approx: true },
        { id: 'offer', label: 'Offers (January Round 1)', month: 1, yearOffset: 1, kind: 'offer', approx: true },
      ],
      steps: [
        { label: 'Add Western Sydney Medicine (725505) to your UAC preferences', dateId: 'apply' },
        { label: 'Rural applicants: apply for the Rural Entry Admission Scheme', dateId: 'apply' },
        interviewPrep, acceptOffer,
      ],
      costs: [CSP_MEDICINE_2027],
      pathways: [
        { kind: 'rural', name: 'Rural Entry Admission Scheme (REAS)', detail: 'Minimum ATAR 91.50.' },
        { kind: 'other', name: 'Greater Western Sydney', detail: 'Minimum ATAR 93.50 for 5+ consecutive years in a GWS postcode.' },
        { kind: 'indigenous', name: 'Aboriginal and Torres Strait Islander Pathway Program', detail: 'See Western Sydney University for details.' },
      ],
      sources: [
        { label: 'WSU: MD applicant FAQs', url: 'https://www.westernsydney.edu.au/future/study/how-to-apply/md-applicants/frequently-asked-questions' },
        { label: 'UAC: medicine key dates', url: 'https://uac.edu.au/current-applicants/undergraduate-applications-and-offers/medicine-key-dates' },
      ],
      lastChecked: CHECKED,
    }],
  },
  {
    id: 'csu', name: 'Charles Sturt University', short: 'Charles Sturt', country: 'AU', region: 'NSW', city: 'Orange',
    programs: [{
      id: 'csu-bclinsci-md',
      name: 'Bachelor of Clinical Science (Medicine) / Doctor of Medicine',
      entry: 'undergrad', timing: 'school', length: '5 years', campus: 'Orange, then rural clinical schools in NSW and VIC',
      tests: ['ucat'],
      interview: 'Multiple Mini Interview (MMI), typically via Zoom, late November.',
      atar: { min: 95.5, note: 'Minimum 95.50; 91.50 for rural entry.' },
      prerequisites: ['Check the CSU course page.'],
      applyVia: ['uac'],
      cycle: 2026,
      keyDates: [
        { id: 'apply', label: 'UAC preference deadline', month: 9, day: 25, yearOffset: 0, kind: 'apply' },
        { id: 'invite', label: 'Interview invitations', month: 10, yearOffset: 0, kind: 'interview', approx: true },
        { id: 'interview', label: 'MMIs', month: 11, yearOffset: 0, kind: 'interview', approx: true },
        { id: 'offer', label: 'Offers (January Round 1)', month: 1, yearOffset: 1, kind: 'offer', approx: true },
      ],
      steps: [
        { label: 'Add CSU Medicine (214478) to your UAC preferences', dateId: 'apply' },
        interviewPrep, acceptOffer,
      ],
      costs: [CSP_MEDICINE_2027],
      pathways: [{ kind: 'rural', name: 'Rural entry', detail: 'Minimum ATAR 91.50. The whole program is built around rural practice.' }],
      sources: [
        { label: 'UAC: medicine key dates', url: 'https://uac.edu.au/current-applicants/undergraduate-applications-and-offers/medicine-key-dates' },
        { label: 'Charles Sturt: studying medicine', url: 'https://charlie.csu.edu.au/2026/04/14/want-to-study-medicine-heres-everything-you-need-to-know/' },
      ],
      lastChecked: CHECKED,
    }],
  },
  {
    id: 'usyd', name: 'The University of Sydney', short: 'Sydney', country: 'AU', region: 'NSW', city: 'Sydney (Camperdown), Dubbo',
    programs: [
      {
        id: 'usyd-double-md',
        name: 'Bachelor of Science or Arts / Doctor of Medicine (Double Degree)',
        entry: 'provisional', timing: 'school', length: '7 years',
        tests: ['none'],
        testNote: 'No UCAT. Online assessment day (interview and written assessment) instead.',
        interview: 'Online assessment day with an interview and written assessment.',
        atar: { min: 99.95, note: 'ATAR 99.95. About 30 domestic places.' },
        prerequisites: ['Check the course page for mathematics requirements.'],
        applyVia: ['uac'],
        applyNote: 'UAC preference for 513715 (Arts) or 513720 (Science). No separate application for UAC applicants.',
        cycle: 2026,
        keyDates: [
          { id: 'apply1', label: 'UAC preference deadline for assessment day 1', month: 12, day: 13, yearOffset: 0, kind: 'apply' },
          { id: 'day1', label: 'Online assessment day 1', month: 12, day: 18, yearOffset: 0, kind: 'interview' },
          { id: 'apply2', label: 'UAC preference deadline for assessment day 2', month: 1, day: 10, yearOffset: 1, kind: 'apply' },
          { id: 'day2', label: 'Online assessment day 2', month: 1, day: 18, yearOffset: 1, kind: 'interview' },
        ],
        steps: [
          { label: 'Add the double degree to your UAC preferences before the assessment day you need', dateId: 'apply1' },
          { label: 'Attend the first assessment day after your ATAR is released', dateId: 'day1' },
          acceptOffer,
        ],
        costs: [CSP_MEDICINE_2027 + ' during the MD years; science/arts rates in the bachelor\'s years'],
        places: 'About 30 domestic and 10 international places.',
        pathways: [],
        sources: [
          { label: 'UAC: medicine key dates', url: 'https://uac.edu.au/current-applicants/undergraduate-applications-and-offers/medicine-key-dates' },
          { label: 'Sydney: BSc / MD', url: 'https://www.sydney.edu.au/courses/courses/uc/bachelor-of-science-and-doctor-of-medicine.html' },
        ],
        lastChecked: CHECKED,
      },
      {
        id: 'usyd-md',
        name: 'Doctor of Medicine (graduate entry)',
        entry: 'graduate', timing: 'graduate', length: '4 years', campus: 'Metropolitan stream or Dubbo stream',
        tests: ['gamsat'],
        testNote: 'At least 50 in each GAMSAT section. Section scores rank applicants. Waived for Indigenous applicants from 2027.',
        interview: 'Used for the Dubbo stream, Indigenous applicants and ties.',
        grades: 'Minimum GPA 5.0 (7-point scale); 4.5 for rural applicants.',
        prerequisites: ['Any bachelor\'s degree.'],
        applyVia: ['uac', 'sydney'],
        applyNote: 'Sydney is not in GEMSAS. Get a UAC Qualifications Assessment Service statement, then apply on the Sydney Student Portal.',
        cycle: 2026,
        keyDates: [
          { id: 'apply', label: 'Sydney MD applications (GPA must be met by early June)', month: 6, day: 4, yearOffset: 0, kind: 'apply' },
          { id: 'assess', label: 'Assessment', month: 7, yearOffset: 0, kind: 'interview', approx: true },
        ],
        steps: [
          { label: 'Request a UAC Qualifications Assessment Service (QAS) statement' },
          { label: 'Submit the online MD application', dateId: 'apply' },
          { label: 'Dubbo stream: write a personal statement', templateId: 'personal-statement' },
          { label: 'Rural pathway: complete the rural certification form (signed in the application year)', templateId: 'rural-statement' },
          acceptOffer,
        ],
        costs: ['Metropolitan CSP, Metropolitan Bonded and Dubbo CSP places. ' + CSP_MEDICINE_2027],
        pathways: [
          { kind: 'rural', name: 'Rural pathway and Dubbo stream', detail: '10 cumulative or 5 consecutive years in an inner regional to very remote area. Dubbo stream is taught in Dubbo with a rural focus.' },
          { kind: 'indigenous', name: 'Indigenous pathways', detail: 'Routes for bachelor\'s holders and for recent master\'s or PhD graduates.' },
        ],
        sources: [{ label: 'Sydney: MD domestic admissions guide 2027', url: 'https://www.sydney.edu.au/content/dam/corporate/documents/faculty-of-medicine-and-health/md-dmd/md-domestic-admissions-guide.pdf' }],
        lastChecked: CHECKED,
      },
    ],
  },
  {
    id: 'mq', name: 'Macquarie University', short: 'Macquarie', country: 'AU', region: 'NSW', city: 'Sydney (Macquarie Park)',
    programs: [gemsasMd({
      id: 'mq-md',
      interview: 'Macquarie Mini Interview.',
      testNote: 'Check the GEMSAS Guide for Macquarie\'s test and GPA requirements.',
      grades: 'Bachelor of Clinical Science graduates get a 3% bonus on weighted GPA.',
      costs: ['Fees: Macquarie lists "see annual fee"; check the course page. The MD includes a placement in Hyderabad, India.', GEMSAS_DATES.fee],
      pathways: [{ kind: 'other', name: 'Bachelor of Clinical Science pathway', detail: 'BCS graduates get a 3% GPA bonus and up to 30 interview places.' }],
      sources: [
        { label: 'Macquarie: undergraduate pathways', url: 'https://www.mq.edu.au/faculty-of-medicine-health-and-human-sciences/macquarie-md/undergraduate-pathways' },
        GEMSAS_DATES.source,
      ],
    })],
  },
  {
    id: 'uow', name: 'University of Wollongong', short: 'Wollongong', country: 'AU', region: 'NSW', city: 'Wollongong',
    programs: [gemsasMd({
      id: 'uow-md',
      tests: ['gamsat', 'casper'],
      testNote: 'GAMSAT 50 overall with no section below 50. Casper is used to select for interview.',
      interview: 'Online MMI (week of 17 September in 2026).',
      grades: 'Weighted GPA 5.5 or higher.',
      selection: 'Interview rank: 50% Casper, 50% admissions bonuses. Offers: 70% interview, 30% bonuses.',
      keyDates: [
        ...GEMSAS_DATES.keyDates.slice(0, 2),
        { id: 'bonus', label: 'UOW admissions bonus form closes', month: 6, day: 15, yearOffset: 0, kind: 'docs' },
        { id: 'interview', label: 'UOW MMIs', month: 9, day: 17, yearOffset: 0, kind: 'interview' },
        { id: 'offer', label: 'First-round offers', month: 10, yearOffset: 0, kind: 'offer', approx: true },
      ],
      steps: [
        { label: 'Submit your GEMSAS application', dateId: 'gemsas-close' },
        { label: 'Sit Casper for Wollongong' },
        { label: 'Submit the UOW admissions bonus form', dateId: 'bonus' },
        interviewPrep, acceptOffer,
      ],
      pathways: [
        { kind: 'rural', name: 'Rural Entry Pathway', detail: 'Rural-regional, Health Access Stream and Rural End-to-End tracks with minimum rural places.' },
        { kind: 'indigenous', name: 'Aboriginal and Torres Strait Islander Pathway', detail: 'UOW aims for 15% of places in each track.' },
        { kind: 'other', name: 'Bachelor of Pre-Medicine, Science and Health', detail: 'UOW undergraduate pathway degree (UAC 757500).' },
      ],
      sources: [
        { label: 'UOW: domestic MD applicants', url: 'https://www.uow.edu.au/study/doctor-of-medicine/domestic-applicants/' },
        GEMSAS_DATES.source,
      ],
    })],
  },
  {
    id: 'nd-syd', name: 'The University of Notre Dame Australia (Sydney)', short: 'Notre Dame Sydney', country: 'AU', region: 'NSW', city: 'Sydney (Darlinghurst)',
    programs: [gemsasMd({
      id: 'nd-syd-md',
      tests: ['gamsat', 'casper'],
      testNote: 'No published minimum. 2027 interview averages: GPA 6.77, GAMSAT 68.88.',
      interview: 'Online MMI.',
      steps: [
        { label: 'Submit your GEMSAS application', dateId: 'gemsas-close' },
        { label: 'Sit Casper for Notre Dame' },
        interviewPrep, acceptOffer,
      ],
      pathways: [{ kind: 'indigenous', name: 'Indigenous pathway', detail: 'Dedicated pathway for Aboriginal and Torres Strait Islander applicants.' }],
      sources: [
        { label: 'Notre Dame: Doctor of Medicine', url: 'https://www.notredame.edu.au/programs/school-of-medicine/postgraduate/doctor-of-medicine' },
        GEMSAS_DATES.source,
      ],
    })],
  },
  // ───────────────────────────── ACT ─────────────────────────────
  {
    id: 'anu', name: 'Australian National University', short: 'ANU', country: 'AU', region: 'ACT', city: 'Canberra',
    programs: [gemsasMd({
      id: 'anu-mchd',
      name: 'Doctor of Medicine and Surgery (MChD)',
      testNote: 'GAMSAT 50 overall and 50 in each section to be considered for interview.',
      interview: 'Online interview; domestic interviews in September.',
      grades: 'Weighted GPA 5.0 to be considered for interview.',
      prerequisites: ['A bachelor\'s degree. No preferred degrees or prerequisite subjects.'],
      pathways: [
        { kind: 'rural', name: 'Rural background', detail: 'About 29% of the intake. 5 consecutive or 10 cumulative years in MM 2–7; answer the rurality question in GEMSAS.' },
        { kind: 'indigenous', name: 'Indigenous priority', detail: 'Priority access to places; Indigenous interviews in July.' },
        { kind: 'other', name: 'Bonded Medical Program', detail: 'CSP in return for a regional, rural or remote return-of-service obligation.' },
      ],
      sources: [
        { label: 'ANU: MChD admission guidelines', url: 'https://science.anu.edu.au/study/masters/doctor-medicine-surgery-mchd/admission-requirements' },
        GEMSAS_DATES.source,
      ],
    })],
  },
  // ───────────────────────────── VIC ─────────────────────────────
  {
    id: 'monash', name: 'Monash University', short: 'Monash', country: 'AU', region: 'VIC', city: 'Melbourne (Clayton), Gippsland',
    programs: [
      {
        id: 'monash-direct',
        name: 'Bachelor of Medical Science and Doctor of Medicine (Direct entry)',
        entry: 'undergrad', timing: 'school', length: '5 years', campus: 'Clayton',
        tests: ['ucat'],
        testNote: 'UCAT is mandatory and counts in the ranking. Situational Judgement only breaks ties.',
        interview: 'MMI: six stations, 2 minutes reading and 8 minutes each, online via Zoom. December round (UCAT only) and January round (UCAT + ATAR equally).',
        atar: { min: 90, typical: 'Offers usually much higher', note: 'Minimum 90; offers are usually much higher. Must have finished Year 12 no more than 2 years before starting.' },
        prerequisites: [
          'VCE English Units 3/4 study score 30+ (35+ EAL); IB English SL 5 / HL 4',
          'VCE Chemistry Units 3/4 study score 30+; IB Chemistry SL 5 / HL 4',
          'Biology not required (free online bridging course in January)',
        ],
        selection: '2027 December-round UCAT cut-offs: 2390 (Victorian, non-rural), 2120 (Dean\'s Rural List).',
        applyVia: ['vtac'],
        cycle: 2026,
        keyDates: [
          { id: 'apply', label: 'VTAC timely applications close (keep Medicine in your preferences)', month: 9, day: 28, yearOffset: 0, kind: 'apply' },
          { id: 'mmi-dec', label: 'December MMI round (Victorian and rural applicants)', month: 12, yearOffset: 0, kind: 'interview', approx: true },
          { id: 'mmi-jan', label: 'January MMI round', month: 1, yearOffset: 1, kind: 'interview', approx: true },
        ],
        steps: [
          { label: 'Add Monash Medicine to your VTAC preferences', dateId: 'apply', detail: 'Removing it after the deadline cannot be undone.' },
          { label: 'Rural applicants: apply for the Dean\'s Rural List / Extended Rural Cohort', dateId: 'apply' },
          interviewPrep, acceptOffer,
        ],
        costs: [CSP_MEDICINE_2027],
        places: 'About 137 CSP places, including 30 Extended Rural Cohort places.',
        pathways: [
          { kind: 'rural', name: 'Extended Rural Cohort', detail: '30 CSP places (VTAC 2800311261). Years 1–2 at Clayton, most clinical years in rural Victoria. 27% of places go to the Dean\'s Rural List.' },
          { kind: 'indigenous', name: 'Monash Indigenous Entry Scheme', detail: 'Exempt from competitive ranking; a panel interview replaces the MMI and UCAT.' },
        ],
        sources: [
          { label: 'Monash: direct entry requirements', url: 'https://www.monash.edu/medicine/medical-school/direct-entry/domestic/entry-requirements' },
          { label: 'Monash: 2027 domestic MD course guide', url: 'https://www.monash.edu/__data/assets/pdf_file/0010/3652984/Monash-MNHS-MD-Domestic-Course-Guide-2027.pdf' },
        ],
        lastChecked: CHECKED,
      },
      {
        id: 'monash-grad',
        name: 'Bachelor of Medical Science and Doctor of Medicine (Graduate entry)',
        entry: 'graduate', timing: 'graduate', length: '4 years', campus: 'Gippsland',
        tests: ['none'],
        testNote: 'No GAMSAT. Selection uses your Weighted Average Mark (WAM) and an MMI.',
        interview: 'MMI with six stations.',
        grades: 'WAM of at least 70. 2027 interview cut-off for non-rural applicants: WAM 83.2. Only two attempts allowed.',
        prerequisites: ['A specific degree: Bachelor of Biomedical Science, Pharmacy (Hons), Physiotherapy (Hons), Science with specified units, or Federation University\'s Biomedical Science (Gippsland Partnership Program).'],
        applyVia: ['monash-grad'],
        cycle: 2026,
        keyDates: [],
        steps: [{ label: 'Check Monash\'s applications page for dates and the application route' }, interviewPrep, acceptOffer],
        costs: [CSP_MEDICINE_2027],
        pathways: [
          { kind: 'rural', name: 'Dean\'s Rural List', detail: 'At least 27% of places; lower WAM thresholds.' },
          { kind: 'indigenous', name: 'Indigenous entry', detail: 'Exempt from competitive ranking; panel interview.' },
        ],
        sources: [{ label: 'Monash: graduate entry requirements', url: 'https://www.monash.edu/medicine/medical-school/graduate-entry/domestic/entry-requirements' }],
        lastChecked: CHECKED,
      },
    ],
  },
  {
    id: 'unimelb', name: 'The University of Melbourne', short: 'Melbourne', country: 'AU', region: 'VIC', city: 'Melbourne (Parkville)',
    programs: [gemsasMd({
      id: 'unimelb-md',
      interview: 'Multi-Mini Interview (MMI). Interview requests mid to late August.',
      applyVia: ['gemsas', 'melbourne'],
      applyNote: 'Standard pathway via GEMSAS. Guaranteed Entry, Full Fee Priority, North Western, Rural and Indigenous pathways apply through Melbourne\'s own portal.',
      prerequisites: ['A bachelor\'s degree (e.g. Biomedicine, Science). Check the Handbook for any prerequisite subjects.'],
      steps: [
        { label: 'Standard pathway: submit your GEMSAS application', dateId: 'gemsas-close' },
        { label: 'Special pathways: apply in the Melbourne portal (rural applicants upload residency documents)', dateId: 'gemsas-close' },
        { label: 'Rural applicants: write a personal statement if selected', templateId: 'rural-statement' },
        interviewPrep, acceptOffer,
      ],
      costs: ['Limited Commonwealth supported places. ' + CSP_MEDICINE_2027, 'International: A$122,976 first year (2026 indicative)', GEMSAS_DATES.fee],
      pathways: [
        { kind: 'other', name: 'Guaranteed entry (Chancellor\'s Scholars)', detail: 'Chancellor\'s Scholars from school are guaranteed a graduate place after their undergraduate degree.' },
        { kind: 'rural', name: 'Rural pathway and La Trobe Bendigo', detail: 'La Trobe Bachelor of Biomedical Science (Medical) graduates need no extra rural documents.' },
        { kind: 'indigenous', name: 'Indigenous pathway', detail: 'Submit a Confirmation of Identity.' },
      ],
      sources: [
        { label: 'Melbourne: MD how to apply', url: 'https://study.unimelb.edu.au/find/courses/graduate/doctor-of-medicine/how-to-apply/' },
        { label: 'Melbourne: how to become a doctor', url: 'https://study.unimelb.edu.au/find/pathways/doctor/' },
        GEMSAS_DATES.source,
      ],
    })],
  },
  {
    id: 'deakin', name: 'Deakin University', short: 'Deakin', country: 'AU', region: 'VIC', city: 'Geelong (Waurn Ponds)',
    programs: [gemsasMd({
      id: 'deakin-md',
      testNote: 'GAMSAT 50 overall and 50 in each section, sat within four years.',
      interview: 'MMI with up to six 5-minute stations in September; minimum 50%.',
      grades: 'Weighted GPA 5.0 over the most recent three years of study.',
      selection: 'Final score: 50% academic (GPA + GAMSAT), 50% MMI.',
      costs: ['A$14,046 a year (CSP, 2027 estimate)', GEMSAS_DATES.fee],
      pathways: [
        { kind: 'rural', name: 'Rural Training Stream', detail: 'About 30 places, priority to Western Victoria; at least 50% of all places go to rural-background students.' },
        { kind: 'indigenous', name: 'Indigenous Entry Stream', detail: 'Apply directly to the School of Medicine; no GAMSAT; GPA 5.0+ and interview 50%+.' },
      ],
      sources: [{ label: 'Deakin: Doctor of Medicine', url: 'https://www.deakin.edu.au/course/doctor-medicine' }, GEMSAS_DATES.source],
    })],
  },
  // ───────────────────────────── QLD ─────────────────────────────
  {
    id: 'uq', name: 'The University of Queensland', short: 'UQ', country: 'AU', region: 'QLD', city: 'Brisbane, plus regional pathways',
    programs: [
      {
        id: 'uq-provisional',
        name: 'Doctor of Medicine (provisional entry from school)',
        entry: 'provisional', timing: 'school', length: '3 + 4 years (bachelor\'s, then MD)',
        tests: ['ucat'],
        testNote: '2026 lowest UCAT score invited to interview: 2290 (provisional), 1960 (Rural Background Sub-quota).',
        interview: 'Multiple mini-interview (MMI) in the year you apply.',
        atar: { min: 95, typical: '2026 median offer 99.65', note: 'Minimum adjusted ATAR 95. 2026 median offer 99.65 (non-bonded, before adjustments).' },
        prerequisites: ['Queensland Year 12 English (or equivalent).', 'Must be in your final year of school, doing Year 12 for the first time.'],
        selection: 'Progress to the MD with a GPA of 5.0+ in a UQ bachelor\'s finished in minimum time.',
        applyVia: ['qtac'],
        cycle: 2026,
        keyDates: [
          { id: 'apply', label: 'QTAC application for provisional MD', month: 9, day: 30, yearOffset: 0, kind: 'apply', approx: true },
          { id: 'interview', label: 'UQ MMIs', month: 11, yearOffset: 0, kind: 'interview', approx: true },
        ],
        steps: [
          { label: 'Apply through QTAC for a UQ bachelor\'s with provisional MD entry', dateId: 'apply' },
          { label: 'Rural applicants: apply for the Rural Background Sub-quota', templateId: 'rural-statement' },
          interviewPrep, acceptOffer,
        ],
        costs: [CSP_MEDICINE_2027 + ' in the MD years'],
        places: 'About 275 domestic MD places a year; 28% for the Rural Background Sub-quota.',
        pathways: [
          { kind: 'rural', name: 'Regional Medical Pathways', detail: 'About 60 places via CQUniversity (Central Queensland–Wide Bay) and 36 via UniSQ (Darling Downs–South West). Both use UCAT.' },
          { kind: 'other', name: 'Bonded places', detail: '3 years of service in regional, rural or remote areas after the MD. Lower ATAR range.' },
          { kind: 'indigenous', name: 'First Nations pathway', detail: 'See UQ\'s First Nations MD pathway page.' },
        ],
        sources: [
          { label: 'UQ: provisional entry requirements', url: 'https://study.uq.edu.au/admissions/doctor-medicine/pathways-high-school-leavers/provisional-entry/entry-requirements' },
          { label: 'UQ: how to apply (provisional)', url: 'https://study.uq.edu.au/admissions/doctor-medicine/provisional-entry/how-to-apply' },
          { label: 'UCAT ANZ: universities', url: 'https://www.ucat.edu.au/ucat-anz/universities/' },
        ],
        lastChecked: CHECKED,
      },
      gemsasMd({
        id: 'uq-md-grad',
        interview: 'MMI.',
        testNote: 'Check the GEMSAS Guide for UQ\'s GPA and GAMSAT requirements.',
        sources: [{ label: 'UQ: Doctor of Medicine', url: 'https://study.uq.edu.au/study-options/programs/doctor-medicine-5740' }, GEMSAS_DATES.source],
      }),
    ],
  },
  {
    id: 'griffith', name: 'Griffith University', short: 'Griffith', country: 'AU', region: 'QLD', city: 'Gold Coast, Brisbane South',
    programs: [
      {
        id: 'griffith-bmedsci',
        name: 'Bachelor of Medical Science → Doctor of Medicine (school leaver)',
        entry: 'provisional', timing: 'school', length: '2 years + 4 years',
        tests: ['ucat'],
        testNote: 'UCAT is optional but strongly recommended; it breaks ties within ATAR bands. Gold Coast 2026 minimum was 2240.',
        interview: 'No interview for the school-leaver route.',
        atar: { min: 99.9, note: '2026: Gold Coast 99.90, Brisbane South 99.95. Up to 0.25 adjustment for location, rurality, EAS or elite athletes.' },
        prerequisites: ['Assumed knowledge: General English, Mathematical Methods, and one of Biology, Chemistry or Physics.', 'In Year 12 or finished in the past year, with no diploma-level study.'],
        selection: 'Guaranteed MD entry with a GPA of 5.5+.',
        applyVia: ['qtac'],
        cycle: 2026,
        keyDates: [{ id: 'apply', label: 'QTAC application', month: 9, day: 30, yearOffset: 0, kind: 'apply', approx: true }],
        steps: [{ label: 'Apply through QTAC for the Bachelor of Medical Science', dateId: 'apply' }, acceptOffer],
        costs: [CSP_MEDICINE_2027 + ' in the MD years'],
        places: '30 places at Gold Coast and 30 at Brisbane South.',
        pathways: [
          { kind: 'indigenous', name: 'First Peoples Health Pathway', detail: 'For Year 12 First Nations students; no GAMSAT needed.' },
          { kind: 'other', name: 'University of the Sunshine Coast', detail: 'USC Bachelor of Medical Science graduates can enter the Griffith MD without GAMSAT.' },
        ],
        sources: [{ label: 'Griffith: pathways to medicine', url: 'https://www.griffith.edu.au/griffith-health/medicine-pathway' }],
        lastChecked: CHECKED,
      },
      gemsasMd({
        id: 'griffith-md-grad',
        interview: 'GUMSAA interview, online in September.',
        testNote: '2026 medians: GPA 6.729, GAMSAT 69. Interview invitations use 50% GPA, 50% GAMSAT.',
        grades: 'Key degree within the last 10 years.',
        pathways: [
          { kind: 'rural', name: 'Rural Priority Access Scheme', detail: 'MM 2–7 for 5 consecutive or 10 cumulative years.' },
          { kind: 'indigenous', name: 'First Peoples Pathway to Medicine', detail: 'Culturally appropriate interview; no GAMSAT; GPA 5.0+.' },
        ],
        places: '208 domestic places; about 80 for Griffith and USC BMedSci graduates.',
        sources: [{ label: 'Griffith: pathways to medicine', url: 'https://www.griffith.edu.au/griffith-health/medicine-pathway' }, GEMSAS_DATES.source],
      }),
    ],
  },
  {
    id: 'jcu', name: 'James Cook University', short: 'JCU', country: 'AU', region: 'QLD', city: 'Townsville, Cairns',
    programs: [{
      id: 'jcu-mbbs',
      name: 'Bachelor of Medicine, Bachelor of Surgery',
      entry: 'undergrad', timing: 'school', length: '6 years',
      tests: ['none'],
      testNote: 'JCU does not use UCAT or GAMSAT.',
      interview: 'Online panel interview through Kira Talent (US$20 fee). Rounds: late Nov to early Dec, and early January.',
      atar: { note: 'No ATAR threshold. Selection uses academic results plus interview.' },
      prerequisites: ['Units 3/4 English, Mathematical Methods and Chemistry, each at grade C (Specialist Maths meets the Methods requirement).'],
      applyVia: ['qtac', 'jcu'],
      applyNote: 'Apply through QTAC and the JCU Portal. Year 12 applicants also need a Prediction of Academic Achievement form from their school.',
      cycle: 2026,
      keyDates: [
        { id: 'rural', label: 'QTAC Rural Access Scheme closes', month: 9, day: 29, yearOffset: 0, kind: 'apply' },
        { id: 'apply', label: 'QTAC application closes', month: 9, day: 30, yearOffset: 0, kind: 'apply' },
        { id: 'portal', label: 'JCU Portal application closes', month: 9, day: 30, yearOffset: 0, kind: 'apply' },
        { id: 'predict', label: 'Prediction of Academic Achievement form due (Year 12)', month: 10, day: 19, yearOffset: 0, kind: 'docs' },
        { id: 'interview', label: 'Interview round 1', month: 11, day: 24, yearOffset: 0, kind: 'interview' },
        { id: 'interview2', label: 'Interview round 2', month: 1, day: 6, yearOffset: 1, kind: 'interview' },
      ],
      steps: [
        { label: 'Apply through QTAC', dateId: 'apply' },
        { label: 'Complete the JCU Portal application', dateId: 'portal' },
        { label: 'Ask your school for the Prediction of Academic Achievement form', dateId: 'predict', templateId: 'school-letter' },
        interviewPrep, acceptOffer,
      ],
      costs: [CSP_MEDICINE_2027, 'Kira Talent interview fee US$20 plus tax'],
      places: 'About 170 domestic places across Townsville and Cairns.',
      pathways: [
        { kind: 'indigenous', name: 'Indigenous Selection Pathway', detail: 'Needs a Confirmation of Indigenous Status letter from an incorporated community organisation.' },
        { kind: 'rural', name: 'Regional connection', detail: 'No fixed rural quota; location may be considered but does not outweigh merit.' },
      ],
      sources: [{ label: 'JCU: domestic medicine applications', url: 'https://www.jcu.edu.au/applying-to-jcu/domestic/undergraduate-applications/medicine-dentistry-and-veterinary-science' }],
      lastChecked: CHECKED,
    }],
  },
  {
    id: 'bond', name: 'Bond University', short: 'Bond', country: 'AU', region: 'QLD', city: 'Gold Coast',
    programs: [{
      id: 'bond-md',
      name: 'Medical Program (Bachelor of Medical Studies, Doctor of Medicine)',
      entry: 'undergrad', timing: 'school', length: 'About 5 years (14 semesters, three semesters a year)',
      tests: ['psychometric'],
      testNote: 'Online psychometric test (paid to the provider). No UCAT.',
      interview: 'Interview for selected applicants.',
      atar: { min: 96, note: 'ATAR 96+ or IB 38+ to be competitive for the psychometric test (based on the latest intake).' },
      prerequisites: ['English (Units 3/4, grade C) or equivalent.'],
      applyVia: ['bond'],
      cycle: 2026,
      keyDates: [],
      steps: [
        { label: 'Apply directly to Bond (check Bond\'s important dates page)' },
        { label: 'Sit the online psychometric test' },
        interviewPrep, acceptOffer,
      ],
      costs: ['Full fee: A$35,130 per semester (2027 indicative), about A$490k total. No CSP.', 'FEE-HELP loans available for eligible students.'],
      pathways: [{ kind: 'indigenous', name: 'First Nations Medical Scholarship Program', detail: 'See Bond\'s scholarship page.' }],
      sources: [
        { label: 'Bond: entry requirements', url: 'https://bond.edu.au/medical-program-entry-requirements' },
        { label: 'Bond: fees', url: 'https://bond.edu.au/program/medical-program-bachelor-of-medical-studies-doctor-of-medicine/fees' },
        { label: 'Bond: important dates', url: 'https://bond.edu.au/program/medical-program/medical-program-important-dates-deadlines' },
      ],
      lastChecked: CHECKED,
    }],
  },
  // ───────────────────────────── SA ─────────────────────────────
  {
    id: 'adelaide', name: 'Adelaide University', short: 'Adelaide', country: 'AU', region: 'SA', city: 'Adelaide (City)',
    programs: [{
      id: 'adelaide-bms-md',
      name: 'Bachelor of Medical Studies, Doctor of Medicine',
      entry: 'undergrad', timing: 'school', length: '6 years (3 + 3)',
      tests: ['ucat'],
      testNote: 'Required except for the Aboriginal and Torres Strait Islander pathway.',
      interview: 'Interview, worth 40% of the offer ranking.',
      atar: { min: 90, typical: 'Interview and UCAT count for 60%', note: 'Selection rank 90 or above.' },
      prerequisites: ['One of SACE Stage 2 Biology, Chemistry or Mathematical Methods (or equivalent).'],
      selection: 'UCAT 20%, interview 40%, academic results 40%.',
      applyVia: ['satac'],
      applyNote: 'SATAC codes ABP171 (standard) or ABP271 (Bonded Medical Program).',
      cycle: 2026,
      keyDates: [{ id: 'apply', label: 'SATAC application (strict quota, no late applications)', month: 9, day: 30, yearOffset: 0, kind: 'apply', approx: true }],
      steps: [{ label: 'Apply through SATAC (ABP171 or ABP271)', dateId: 'apply' }, interviewPrep, acceptOffer],
      costs: [CSP_MEDICINE_2027],
      pathways: [{ kind: 'indigenous', name: 'Aboriginal and Torres Strait Islander pathway', detail: 'No UCAT required.' }],
      sources: [{ label: 'Adelaide University: Health study guide 2027', url: 'https://adelaide.edu.au/content/dam/adelaideuniversity/documents/study/pdfs/study-guides/dom/health-study-guide.pdf' }],
      lastChecked: CHECKED,
    }],
  },
  {
    id: 'flinders', name: 'Flinders University', short: 'Flinders', country: 'AU', region: 'SA', city: 'Adelaide (Bedford Park), rural SA, Darwin',
    programs: [
      {
        id: 'flinders-bcs-md',
        name: 'Bachelor of Clinical Sciences / Doctor of Medicine',
        entry: 'provisional', timing: 'school', length: '6 years (MD starts in year 3)',
        tests: ['ucat'],
        interview: 'No interview.',
        atar: { min: 95, typical: 'Median offer 99.45', note: 'Minimum 95.00. Recent offers ranged 93.90–99.95 (median 99.45).' },
        prerequisites: ['None.'],
        selection: 'Ranking: 90% Year 12 results, 10% UCAT. Need a GPA of 5 in BCS year 2 to start the MD.',
        applyVia: ['satac'],
        applyNote: 'SATAC code 214941.',
        cycle: 2026,
        keyDates: [{ id: 'apply', label: 'SATAC application (may close without notice)', month: 9, day: 30, yearOffset: 0, kind: 'apply', approx: true }],
        steps: [
          { label: 'Apply through SATAC (214941)', dateId: 'apply' },
          { label: 'Rural or Indigenous sub-quota: send your statutory declaration or Common Seal letter to SATAC within 10 working days', templateId: 'rural-statement' },
          acceptOffer,
        ],
        costs: ['A$11,916 a year (2027 indicative CSP)'],
        places: 'About 35 domestic places in SA and 12 in the NT.',
        pathways: [
          { kind: 'rural', name: 'Rural and remote sub-quota', detail: '5 consecutive or 10 cumulative years in RA2–RA5; statutory declaration to SATAC.' },
          { kind: 'indigenous', name: 'Indigenous sub-quota', detail: 'Up to 5 places; Common Seal letter or statutory declaration.' },
        ],
        sources: [{ label: 'Flinders: BClinSc / MD', url: 'https://www.flinders.edu.au/study/courses/bachelor-clinical-sciences-doctor-medicine' }],
        lastChecked: CHECKED,
      },
      {
        id: 'flinders-md-grad',
        name: 'Doctor of Medicine (graduate entry)',
        entry: 'graduate', timing: 'graduate', length: '4 years', campus: 'Adelaide, rural SA (SARM) or NT',
        tests: ['gamsat'],
        interview: 'Check Flinders for the interview format.',
        prerequisites: ['A completed bachelor\'s degree.'],
        applyVia: ['flinders'],
        cycle: 2026,
        keyDates: [],
        steps: [{ label: 'Check Flinders\' medical pathways page for the application route and dates' }, interviewPrep, acceptOffer],
        costs: [CSP_MEDICINE_2027],
        places: 'Up to 45% of MD places go to Flinders graduates.',
        pathways: [
          { kind: 'rural', name: 'SA Rural Medical Program (SARM)', detail: 'Up to 60 places, all four years in rural SA.' },
          { kind: 'other', name: 'NT Medical Program', detail: 'All four years in the NT; priority to NT residents and Aboriginal and Torres Strait Islander applicants; 2-year return of service for employer-reserved places.' },
          { kind: 'indigenous', name: 'Indigenous Entry Stream', detail: 'For degree holders without a GAMSAT score; apply directly.' },
        ],
        sources: [{ label: 'Flinders: Medicine 2027 brochure', url: 'https://www.flinders.edu.au/content/dam/documents/study/domestic/study-area-brochures/medicine.pdf' }],
        lastChecked: CHECKED,
      },
    ],
  },
  // ───────────────────────────── WA ─────────────────────────────
  {
    id: 'uwa', name: 'The University of Western Australia', short: 'UWA', country: 'AU', region: 'WA', city: 'Perth',
    programs: [
      {
        id: 'uwa-assured',
        name: 'Doctor of Medicine via Bachelor of Biomedicine (Specialised), Assured Pathway',
        entry: 'provisional', timing: 'school', length: '6 years',
        tests: ['ucat'],
        testNote: 'No minimum UCAT; cut-off set by ranking.',
        interview: 'Multiple mini interview (MMI).',
        atar: { min: 98, note: 'Minimum 98 (Rural, Broadway and High Academic Achiever quotas); 90 for the Indigenous school-leaver pathway.' },
        prerequisites: ['Recommended: Chemistry and Mathematics Applications or higher.'],
        selection: 'ATAR 30%, interview 50%, UCAT 20%. Keep a selection GPA of 5.5+ in the first two years.',
        applyVia: ['tisc'],
        cycle: 2026,
        keyDates: [{ id: 'apply', label: 'TISC applications close (late September)', month: 9, day: 30, yearOffset: 0, kind: 'apply', approx: true }],
        steps: [
          { label: 'Apply through TISC', dateId: 'apply' },
          { label: 'Rural applicants: submit UWA\'s Rural Eligibility form with your TISC application', dateId: 'apply' },
          interviewPrep, acceptOffer,
        ],
        costs: [CSP_MEDICINE_2027 + ' in the MD years'],
        places: '206 domestic places; up to half for school leavers; 20 for Broadway schools.',
        pathways: [
          { kind: 'rural', name: 'Rural quota', detail: '30% of domestic places. MM 2–7 for 5 consecutive or 10 cumulative years.' },
          { kind: 'indigenous', name: 'Aboriginal and Torres Strait Islander pathway', detail: 'Minimum ATAR 90; up to 10% of domestic places.' },
        ],
        sources: [{ label: 'UWA: Doctor of Medicine', url: 'https://www.uwa.edu.au/study/courses/doctor-of-MEDICINE' }],
        lastChecked: CHECKED,
      },
      gemsasMd({
        id: 'uwa-md-grad',
        testNote: 'GAMSAT 55 overall, no section below 50.',
        interview: 'MMI.',
        grades: 'Selection GPA 5.5+.',
        selection: 'Final ranking: GPA 30%, GAMSAT 20%, interview 50%.',
        pathways: [{ kind: 'rural', name: 'Rural graduates', detail: 'Rurality counts for 25% of the ranking.' }],
        sources: [{ label: 'UWA: Doctor of Medicine', url: 'https://www.uwa.edu.au/study/courses/doctor-of-MEDICINE' }, GEMSAS_DATES.source],
      }),
    ],
  },
  {
    id: 'curtin', name: 'Curtin University', short: 'Curtin', country: 'AU', region: 'WA', city: 'Perth (Bentley)',
    programs: [{
      id: 'curtin-mbbs',
      name: 'Bachelor of Medicine, Bachelor of Surgery',
      entry: 'undergrad', timing: 'school', length: '5 years',
      tests: ['ucat', 'casper'],
      testNote: 'UCAT ANZ and Casper in the application year. Aboriginal and Torres Strait Islander applicants don\'t need UCAT.',
      interview: 'Multiple Mini Interview (MMI) for top-ranked applicants.',
      atar: { min: 95, note: 'Minimum 95; equity and rural bonus points can raise your selection rank.' },
      prerequisites: ['Chemistry ATAR (essential).', 'WACE English scaled score 50+.', 'Desirable: Maths Methods/Specialist/Applications, Human Biology or Biology.'],
      selection: 'Ranked on ATAR, UCAT and MMI.',
      applyVia: ['tisc'],
      cycle: 2026,
      keyDates: [{ id: 'apply', label: 'TISC applications close (check the TISC calendar)', month: 9, day: 30, yearOffset: 0, kind: 'apply', approx: true }],
      steps: [
        { label: 'Apply through TISC', dateId: 'apply' },
        { label: 'Sit Casper for Curtin' },
        { label: 'Rural or Indigenous pathway: send the separate application form to Curtin Medical School' },
        interviewPrep, acceptOffer,
      ],
      costs: ['A$14,100 first year (2027 indicative CSP)'],
      pathways: [
        { kind: 'rural', name: 'Rural pathway', detail: 'Separate application form to Curtin Medical School.' },
        { kind: 'indigenous', name: 'Indigenous pathway', detail: 'Separate application; no UCAT.' },
      ],
      sources: [{ label: 'Curtin: MBBS', url: 'https://www.curtin.edu.au/study/offering/course-ug-bachelor-of-medicine-bachelor-of-surgery--b-mbbs/' }],
      lastChecked: CHECKED,
    }],
  },
  {
    id: 'nd-fre', name: 'The University of Notre Dame Australia (Fremantle)', short: 'Notre Dame Fremantle', country: 'AU', region: 'WA', city: 'Fremantle, Broome',
    programs: [gemsasMd({
      id: 'nd-fre-md',
      tests: ['gamsat', 'casper'],
      testNote: 'No published minimum. 2027 interview averages: GPA 6.67, GAMSAT 65.93.',
      interview: 'Online MMI.',
      steps: [
        { label: 'Submit your GEMSAS application', dateId: 'gemsas-close' },
        { label: 'Sit Casper for Notre Dame' },
        interviewPrep, acceptOffer,
      ],
      pathways: [
        { kind: 'rural', name: 'Kimberley Centre for Remote Medical Training (Broome)', detail: 'Priority for long-term Kimberley or Pilbara residents.' },
        { kind: 'indigenous', name: 'Indigenous pathway', detail: 'Dedicated pathway.' },
      ],
      sources: [{ label: 'Notre Dame: Doctor of Medicine', url: 'https://www.notredame.edu.au/programs/school-of-medicine/postgraduate/doctor-of-medicine' }, GEMSAS_DATES.source],
    })],
  },
  // ───────────────────────────── TAS ─────────────────────────────
  {
    id: 'utas', name: 'University of Tasmania', short: 'UTAS', country: 'AU', region: 'TAS', city: 'Hobart, Launceston, Cradle Coast',
    programs: [{
      id: 'utas-bmedsc-md',
      name: 'Bachelor of Medical Science and Doctor of Medicine',
      entry: 'undergrad', timing: 'school', length: '5 years',
      tests: ['ucat'],
      interview: 'Check UTAS\'s selection page.',
      atar: { note: 'No single minimum on the pages we checked. Rural Year 12 applicants get +4 (MM2) or +5 (MM3–7) ATAR points.' },
      prerequisites: ['Check the UTAS course page.'],
      applyVia: ['utas'],
      cycle: 2026,
      keyDates: [{ id: 'apply', label: 'UTAS application closes (strict, no late applications)', month: 9, day: 30, yearOffset: 0, kind: 'apply' }],
      steps: [
        { label: 'Apply on the UTAS online application and rank your campuses', dateId: 'apply' },
        { label: 'Rural applicants: enter all your rural addresses in the application', dateId: 'apply' },
        acceptOffer,
      ],
      costs: ['A$13,558 a year (2027 indicative CSP). International A$92,950 a year.'],
      pathways: [
        { kind: 'rural', name: 'Rural applicants', detail: '5 consecutive or 10 cumulative years in MM2–7 (all of Tasmania counts). ATAR adjustment for Year 12 leavers.' },
        { kind: 'indigenous', name: 'Medicine Aboriginal entry pathway', detail: 'See UTAS\'s Aboriginal entry page.' },
      ],
      sources: [
        { label: 'UTAS: course page', url: 'https://www.utas.edu.au/courses/health/courses/h3x-bachelor-of-medical-science-and-doctor-of-medicine' },
        { label: 'UTAS: rural application process', url: 'https://www.utas.edu.au/study/apply/medicine-rural-application-process' },
        { label: 'UCAT ANZ: universities', url: 'https://www.ucat.edu.au/ucat-anz/universities/' },
      ],
      lastChecked: CHECKED,
    }],
  },
  // ───────────────────────────── NZ ─────────────────────────────
  {
    id: 'auckland', name: 'Waipapa Taumata Rau, University of Auckland', short: 'Auckland', country: 'NZ', region: 'AKL', city: 'Auckland (Grafton)',
    programs: [
      {
        id: 'auckland-mbchb',
        name: 'Bachelor of Medicine and Bachelor of Surgery (MBChB), first-year entry',
        entry: 'undergrad', timing: 'first-year', length: '6 years (first year + 5 years MBChB)',
        tests: ['casper'],
        testNote: 'From 2028 entry: Casper 50% + MMI 50% (MMI minimum threshold). No UCAT. 2027 entry still used UCAT ANZ (15%).',
        interview: 'MMI: 7 assessed stations, 30 seconds reading + 3 minutes response each.',
        grades: '2028 entry: GPA 6.0 across BIOSCI 107, CHEM 190, POPLHLTH 111 and MEDSCI 142, with no grade below B in the eight courses.',
        prerequisites: [
          'University Entrance (NCEA) to start a BHSc, BBiomedSc or BSc at Auckland.',
          'First-year core: BIOSCI 107, CHEM 190, MEDSCI 142, POPLHLTH 111, WTRMHS 100 (or WTRSCI 100) + three degree courses.',
        ],
        applyVia: ['auckland'],
        applyNote: 'Apply for your first-year degree, then apply for MBChB during that year.',
        cycle: 2027,
        keyDates: [
          { id: 'apply', label: 'MBChB application closes (no late applications)', month: 7, day: 1, yearOffset: 0, kind: 'apply' },
          { id: 'interview', label: 'MMIs', month: 9, yearOffset: 0, kind: 'interview', approx: true },
          { id: 'offer', label: 'Offers for clinical programmes', month: 12, yearOffset: 0, kind: 'offer', approx: true },
          { id: 'start', label: 'MBChB Year 2 begins', month: 2, yearOffset: 1, kind: 'start', approx: true },
        ],
        steps: [
          { label: 'In your final school year: apply to Auckland for a BHSc, BBiomedSc or BSc and plan the core courses' },
          { label: 'Apply for MBChB (and tick MAPAS or RRAS if eligible)', dateId: 'apply' },
          { label: 'Sit Casper for Auckland in your application year' },
          { label: 'RRAS: ask your school for an attendance letter', templateId: 'school-letter' },
          interviewPrep, acceptOffer,
        ],
        costs: ['NZ$20,702 a year (2027 indicative, incl. GST), plus the Student Services Fee (about NZ$1,158).'],
        places: '317 domestic places a year.',
        pathways: [
          { kind: 'indigenous', name: 'MAPAS (Māori and Pacific Admission Scheme)', detail: 'Verify whakapapa or Pacific ancestry; MMI plus a 5-station MAPAS interview.' },
          { kind: 'rural', name: 'Regional & Rural Admissions Scheme (RRAS)', detail: '5+ years of primary or 3+ years of secondary schooling in a rural or regional area; ranked separately.' },
          { kind: 'equity', name: 'Other seats', detail: 'Places for disability, refugee background and low socioeconomic (decile 1–3) school leavers.' },
        ],
        sources: [
          { label: 'Auckland: MBChB programme', url: 'https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-medicine-and-bachelor-of-surgery-mbchb.html' },
          { label: 'Auckland: Dean\'s determination 2027', url: 'https://www.auckland.ac.nz/assets/fmhs/study-with-us/clinical-admissions-selection/2027-fmhs-deans-determination-ug-clinical-admissions.pdf' },
          { label: 'Auckland: important dates', url: 'https://www.auckland.ac.nz/en/fmhs/study-with-us/application-and-admission/important-dates.html' },
        ],
        lastChecked: CHECKED,
      },
      {
        id: 'auckland-mbchb-grad',
        name: 'MBChB (domestic graduate entry)',
        entry: 'graduate', timing: 'graduate', length: '5 years',
        tests: ['casper'],
        testNote: 'From 2028 entry: MMI 50% + Casper 50%.',
        interview: 'MMI.',
        grades: 'Cumulative GPA 6.0 (B+) from a NZ university degree completed within five years.',
        prerequisites: ['A NZ bachelor\'s degree.'],
        applyVia: ['auckland'],
        cycle: 2027,
        keyDates: [
          { id: 'apply', label: 'MBChB application closes', month: 7, day: 1, yearOffset: 0, kind: 'apply' },
          { id: 'interview', label: 'MMIs', month: 9, yearOffset: 0, kind: 'interview', approx: true },
        ],
        steps: [{ label: 'Apply for MBChB graduate entry', dateId: 'apply' }, { label: 'Sit Casper for Auckland' }, interviewPrep, acceptOffer],
        costs: ['NZ$20,702 a year (2027 indicative).'],
        pathways: [],
        sources: [{ label: 'Auckland: MBChB programme', url: 'https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-medicine-and-bachelor-of-surgery-mbchb.html' }],
        lastChecked: CHECKED,
      },
    ],
  },
  {
    id: 'waikato', name: 'Te Whare Wānanga o Waikato, University of Waikato', short: 'Waikato', country: 'NZ', region: 'WKO', city: 'Hamilton',
    programs: [{
      id: 'waikato-md',
      name: 'Doctor of Medicine (NZ Graduate School of Medicine)',
      entry: 'graduate', timing: 'graduate', length: 'Graduate-entry MD (first intake 2028; subject to accreditation)',
      tests: ['gamsat'],
      testNote: 'GAMSAT 50 overall and no section below 50; a minimum only, not ranked. March of the application year is the last sitting accepted.',
      interview: 'Live online MMI through Kira Talent, early October.',
      grades: 'Any bachelor\'s degree with at least a B average. Results above the minimum don\'t add to your ranking.',
      prerequisites: ['A completed bachelor\'s degree in any subject.', 'Domestic students only.'],
      selection: 'Up to 9 priority points (Māori, Pacific, rural, socioeconomic and others).',
      applyVia: ['waikato'],
      cycle: 2027,
      keyDates: [
        { id: 'apply-open', label: 'Waikato MD applications open', month: 7, yearOffset: 0, kind: 'apply', approx: true },
        { id: 'apply', label: 'Waikato MD applications close', month: 8, yearOffset: 0, kind: 'apply', approx: true },
        { id: 'interview', label: 'MMIs', month: 10, yearOffset: 0, kind: 'interview', approx: true },
        { id: 'offer', label: 'Offers', month: 11, yearOffset: 0, kind: 'offer', approx: true },
        { id: 'start', label: 'Programme begins (late January)', month: 1, yearOffset: 1, kind: 'start', approx: true },
      ],
      steps: [{ label: 'Apply to Waikato for the MD', dateId: 'apply' }, interviewPrep, acceptOffer],
      costs: ['Check Waikato\'s fees page (not yet listed on the admission page).'],
      places: '120 domestic places.',
      pathways: [{ kind: 'equity', name: 'Priority factors', detail: 'Māori, Pacific, rural background and socioeconomic disadvantage are among the priority factors.' }],
      sources: [
        { label: 'Waikato: entry requirements', url: 'https://www.waikato.ac.nz/about/faculties-schools/health/nzgsm/admission/' },
        { label: 'Waikato: GAMSAT', url: 'https://www.waikato.ac.nz/about/faculties-schools/health/nzgsm/gamsat/' },
      ],
      lastChecked: CHECKED,
    }],
  },
  {
    id: 'otago', name: 'Ōtākou Whakaihu Waka, University of Otago', short: 'Otago', country: 'NZ', region: 'OTA', city: 'Dunedin, Christchurch, Wellington',
    programs: [
      {
        id: 'otago-hsfy',
        name: 'MB ChB via Health Sciences First Year (HSFY)',
        entry: 'undergrad', timing: 'first-year', length: '6 years (HSFY + 5 years MB ChB)',
        tests: ['ucat'],
        testNote: 'UCAT ANZ in the application year. 2026 threshold: Verbal Reasoning 20th percentile and Situational Judgement 10th percentile; then not weighted.',
        interview: 'No interview for HSFY or Graduate categories.',
        grades: 'Average 65%+ across your best seven HSFY papers. Pass the HSFY English Diagnostic or ENGL 128.',
        prerequisites: ['University Entrance (NCEA) to enrol in HSFY at Otago.', 'All seven required HSFY papers at Otago in one year, not done before.'],
        selection: 'Ranked on academic score once the UCAT threshold is met.',
        applyVia: ['otago'],
        cycle: 2026,
        keyDates: [
          { id: 'apply-open', label: 'Otago MB ChB applications open', month: 7, day: 1, yearOffset: 0, kind: 'apply' },
          { id: 'apply', label: 'Otago MB ChB applications close', month: 8, day: 13, yearOffset: 0, kind: 'apply' },
          { id: 'offer', label: 'Outcomes by', month: 12, day: 18, yearOffset: 0, kind: 'offer' },
          { id: 'start', label: 'Second-year medicine begins', month: 2, yearOffset: 1, kind: 'start', approx: true },
        ],
        steps: [
          { label: 'In your final school year: apply to Otago for Health Sciences First Year' },
          { label: 'Apply for MB ChB in eVision (tick any equity groups that apply)', dateId: 'apply' },
          { label: 'Māori, Pacific, socioeconomic or refugee applicants: write your supporting statement', templateId: 'equity-statement' },
          { label: 'Rural Origins: get an official school letter or statutory declaration', templateId: 'school-letter' },
          acceptOffer,
        ],
        costs: ['HSFY: about NZ$10,769 for a full-time undergraduate year.', 'MB ChB years 2–6: NZ$20,710 a year (domestic).'],
        places: 'About 322 domestic places for 2027; roughly 70% of non-Alternative places go to HSFY.',
        pathways: [
          { kind: 'indigenous', name: 'Māori equity group', detail: 'Verify ancestry in eVision, submit a supporting statement and tick the box.' },
          { kind: 'equity', name: 'Pacific (NZRIPO), socioeconomic and refugee groups', detail: '500-word statements; endorsement or school letter as required.' },
          { kind: 'rural', name: 'NZ Rural Origins', detail: '4 years of rural schooling or residence (GCH Rural 1–3). No bond.' },
        ],
        sources: [{ label: 'Otago: Medicine admissions', url: 'https://www.otago.ac.nz/healthsciences/students/professional/medicine' }, { label: 'Otago: domestic fees', url: 'https://www.otago.ac.nz/study/fees/domestic-tuition-fees' }],
        lastChecked: CHECKED,
      },
      {
        id: 'otago-grad',
        name: 'MB ChB (Graduate category)',
        entry: 'graduate', timing: 'graduate', length: '5 years',
        tests: ['ucat'],
        testNote: 'UCAT ANZ in the application year, same threshold as HSFY.',
        interview: 'No interview.',
        grades: 'Weighted GPA 5+ (100-level ×0.5, 200-level ×1, 300-level ×1.5). First degree, from a NZ university, within three years.',
        prerequisites: ['A first bachelor\'s degree from a NZ university.'],
        applyVia: ['otago'],
        cycle: 2026,
        keyDates: [
          { id: 'apply-open', label: 'Otago MB ChB applications open', month: 7, day: 1, yearOffset: 0, kind: 'apply' },
          { id: 'apply', label: 'Otago MB ChB applications close', month: 8, day: 13, yearOffset: 0, kind: 'apply' },
          { id: 'offer', label: 'Outcomes by', month: 12, day: 18, yearOffset: 0, kind: 'offer' },
        ],
        steps: [{ label: 'Apply in eVision (Graduate category)', dateId: 'apply' }, acceptOffer],
        costs: ['NZ$20,710 a year (domestic).'],
        pathways: [{ kind: 'other', name: 'Alternative category', detail: 'For other degree holders or health professionals: no UCAT, CV + one-page statement + three referees, Zoom interview. Applications 1 April to 1 May.' }],
        sources: [{ label: 'Otago: Medicine admissions', url: 'https://www.otago.ac.nz/healthsciences/students/professional/medicine' }],
        lastChecked: CHECKED,
      },
    ],
  },
];

/** Adds dentistry / oral health programs (schools-dental.ts) to the matching schools. */
function withDental(schools: School[], extra: Record<string, Program[]>): School[] {
  return schools.map((s) => (extra[s.id] ? { ...s, programs: [...s.programs, ...extra[s.id]] } : s));
}

export const SCHOOLS: School[] = [...withDental(AUNZ_SCHOOLS, DENTAL_PROGRAMS_AUNZ), ...UK_SCHOOLS];

// ---- Lookups ------------------------------------------------------------------

export function allPrograms(): { school: School; program: Program }[] {
  return SCHOOLS.flatMap((school) => school.programs.map((program) => ({ school, program })));
}

export function findSchool(id: string): School | undefined {
  return SCHOOLS.find((s) => s.id === id);
}

export function findProgram(id: string): { school: School; program: Program } | undefined {
  return allPrograms().find((x) => x.program.id === id);
}

export const ENTRY_LABEL: Record<Program['entry'], string> = {
  undergrad: 'Undergraduate',
  provisional: 'Provisional',
  graduate: 'Graduate',
};

export const ENTRY_HELP: Record<Program['entry'], string> = {
  undergrad: 'Straight from school into a medical or dental degree.',
  provisional: 'From school into a bachelor\'s degree with a conditional place in the MD (or the dental master\'s or DMD).',
  graduate: 'Needs a bachelor\'s degree first.',
};
