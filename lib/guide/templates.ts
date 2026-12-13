// Writing templates for the Application Planner. These are scaffolds with
// prompts, not finished text: admissions panels look for the applicant's own
// voice, and copied statements can be flagged. Each school's own word limit and
// questions always win over these.

export type Template = {
  id: string;
  title: string;
  summary: string;
  usedFor: string[];
  length: string;
  tips: string[];
  /** Plain-text scaffold the student copies and fills in. [Brackets] are prompts. */
  body: string;
};

export const TEMPLATES: Template[] = [
  {
    id: 'personal-statement',
    title: 'Personal statement: why medicine',
    summary: 'A one-page statement on why you want to study medicine and what has prepared you.',
    usedFor: ['Sydney MD Dubbo stream', 'Otago Alternative category (one page)', 'Scholarship and special-entry applications', 'UK: the UCAS personal statement uses three set questions (4,000 characters in total). Use sections 1–2 for question 1, your studies for question 2 and sections 3–5 for question 3, and don\'t name one university'],
    length: 'One page or the school\'s word limit (often 300–600 words)',
    tips: [
      'Answer the exact question the school asks. Reuse ideas, never a whole statement.',
      'Show, then reflect: one specific moment, what you did, what it taught you about medicine.',
      'Two or three experiences in depth beat a list of ten.',
      'Be honest about what doctors actually do, including the hard parts.',
      'Cut clichés like "I have always wanted to help people" unless you show it.',
      'Have someone who knows you read it, then read it aloud yourself.',
    ],
    body: `PERSONAL STATEMENT: [School] [Program] [Year]
Word limit: [___]

1. Opening (2–3 sentences)
[A specific moment that made medicine real for you. Not a quote. What did you see, do or realise?]

2. Why medicine, not a nearby career (1 paragraph)
[What draws you to being a doctor rather than a nurse, paramedic, scientist or pharmacist? Mention something concrete you learned about the role: continuity of care, uncertainty, responsibility, teamwork.]

3. Experience 1 (1 paragraph)
[What you did: work, volunteering, caring role, job, team, project.]
[What happened: one specific situation.]
[What you learned about yourself or about people's health.]

4. Experience 2 (1 paragraph)
[A different quality: leadership, resilience after a setback, working with people unlike you, communication.]

5. Understanding of the profession and community (1 paragraph)
[What you know about health needs where you want to work: rural access, Indigenous health, ageing population, mental health. Link to the school's mission if it has one.]

6. Close (2–3 sentences)
[What kind of doctor you want to become and why this program suits that. End forward-looking.]

Checklist before you submit
[ ] Under the word limit
[ ] Every claim is true and I could talk about it in an interview
[ ] Named the program correctly
[ ] No spelling mistakes; read aloud once`,
  },
  {
    id: 'rural-statement',
    title: 'Rural background statement and evidence pack',
    summary: 'For rural entry pathways: prove your rural residence and explain your connection to rural health.',
    usedFor: ['UNSW Rural Entry Admission Pathway', 'Melbourne rural pathway', 'Sydney rural pathway', 'Flinders and UQ rural sub-quotas', 'UWA rural quota', 'Wollongong Rural Entry'],
    length: 'Usually 300–500 words for the statement, plus documents',
    tips: [
      'Most schools test rurality with the Modified Monash Model (MM 2–7) or RA2–RA5. Check your postcode on the Health Workforce Locator.',
      'The usual rule is 5 consecutive or 10 cumulative years. Count from birth.',
      'Start collecting evidence early: it often needs a school, council or JP signature.',
      'Write about the community, not just the distance: what health care looked like there.',
    ],
    body: `RURAL RESIDENCE EVIDENCE: what to gather
[ ] Every address you have lived at since birth, with dates (from/to) and postcode
[ ] MM or RA classification of each postcode (Health Workforce Locator)
[ ] Total years in rural areas: [__] consecutive, [__] cumulative
[ ] School enrolment letters for rural schools attended (see the school letter template)
[ ] Statutory declaration if the school asks for one (signed in front of a JP or authorised witness)
[ ] The school's own rural form, signed in the application year if required

RURAL STATEMENT: [School] [Year]
Word limit: [___]

1. Where you grew up
[Town, region, how long. What daily life and the local economy were like.]

2. Health care in your community
[How far to a GP, hospital or specialist? Who filled the gaps: nurses, Royal Flying Doctor, telehealth, Aboriginal Medical Services? One real example (without private details of other people).]

3. Your involvement
[Work, volunteering, sport, caring, community roles that tie you to rural life.]

4. Why rural medicine
[What you would like to do as a rural doctor. Generalism, procedural skills, staying connected to community.]

5. Commitment
[Where you see yourself training and working. Keep it honest; schools know plans change.]`,
  },
  {
    id: 'equity-statement',
    title: 'Supporting statement for an equity or background pathway',
    summary: 'For Māori, Pacific, socioeconomic and refugee-background pathways (e.g. Otago\'s 500-word statements).',
    usedFor: ['Otago Māori, NZRIPO (Pacific), socioeconomic and refugee groups', 'Auckland MAPAS and other seats', 'AU Aboriginal and Torres Strait Islander pathways (ask the school\'s Indigenous health unit first)'],
    length: 'Often 500 words; follow the school\'s form',
    tips: [
      'Talk to the school\'s Māori, Pacific or Indigenous health admissions team early. They help with verification and endorsements.',
      'Verification of ancestry or identity is usually a separate step; this statement is about you and your aspirations.',
      'Write in your own voice. Te reo Māori, Pacific languages or your community\'s words are welcome where natural.',
      'You don\'t have to share anything you are not comfortable sharing.',
    ],
    body: `SUPPORTING STATEMENT: [Pathway] [School] [Year]
Word limit: [___]

1. Who you are and where you come from
[Whakapapa, family, iwi/hapū, Pacific nation and community, or background, as you choose to share it.]

2. Your experiences
[Experiences of school, community or health care that shaped you. For socioeconomic or refugee-background statements: circumstances that affected your study, and how you managed.]

3. Service and connection
[Roles in your community, church, marae, sport, family responsibilities, work.]

4. Why medicine
[What you want to do as a doctor and for whom. How your background will help you care for patients.]

5. Looking ahead
[Support you will draw on, and what you hope to give back.]

Also needed (check the form)
[ ] Ancestry or identity verification
[ ] Endorsement from a community leader (e.g. Otago NZRIPO)
[ ] School letter (e.g. socioeconomic group)
[ ] Official documents (e.g. refugee status)`,
  },
  {
    id: 'cv',
    title: 'Medicine CV and experience log',
    summary: 'A one-to-two page CV and a running log of experiences you can draw on for statements and interviews.',
    usedFor: ['Otago Alternative category (CV)', 'Scholarship applications', 'Interview preparation for every school'],
    length: '1–2 pages',
    tips: [
      'Keep the log from Year 11. Memories fade; dates and details are what make answers credible.',
      'For each entry, note one story: situation, what you did, result, what you learned.',
      'Most schools don\'t score your CV directly, but interviews draw heavily on it.',
    ],
    body: `[FULL NAME]
[Email] · [Phone] · [Town/City]

EDUCATION
[School / University], [Years]
[ATAR / NCEA endorsement / GPA, key subjects, awards]

HEALTH-RELATED EXPERIENCE
[Role], [Organisation], [Dates], [Hours per week]
- [What you did, in one line]
- [Something you noticed about patients, teams or the system]

WORK
[Role], [Employer], [Dates]
- [Responsibility, customer contact, reliability]

COMMUNITY AND VOLUNTEERING
[Role], [Organisation], [Dates]

LEADERSHIP AND TEAMS
[Captain, prefect, coach, club role], [Dates]

SKILLS AND CERTIFICATES
[First aid (e.g. Senior First Aid), languages, Working with Children Check]

INTERESTS
[One line: shows balance and gives interviewers something to ask about]

REFEREES
[Name, role, relationship, email, phone] (ask first: see the referee request template)

──────────
EXPERIENCE LOG (keep privately, add to it monthly)
Date | Experience | Situation | What I did | Result | What I learned | Quality shown (empathy, teamwork, resilience, ethics, communication)`,
  },
  {
    id: 'referee-request',
    title: 'Email asking someone to be your referee',
    summary: 'A short, polite request that gives your referee everything they need.',
    usedFor: ['Otago Alternative category (three referees)', 'Scholarships', 'Graduate-entry pathways that ask for references'],
    length: 'Under 200 words',
    tips: [
      'Ask at least four weeks before the deadline.',
      'Choose people who know your work and character, not the most senior person you have met.',
      'Send your CV and the school\'s referee instructions with the email.',
      'Thank them afterwards and tell them how it went.',
    ],
    body: `Subject: Referee request for my [School] medicine application

Dear [Title Surname],

I am applying for [Program] at [School] for [Year] entry, and I would be grateful if you would act as one of my referees.

You know me through [context: e.g. two years volunteering at ___ / your Year 12 Chemistry class], and I think you could speak to my [two qualities, e.g. reliability and how I work with patients/people].

What it involves: [a form / an email / a phone call] from the university around [month]. The deadline for referees is [date].

I have attached my CV and the university's referee guidelines. I am happy to meet or answer any questions.

Thank you for considering this.

Kind regards,
[Your name]
[Phone]`,
  },
  {
    id: 'school-letter',
    title: 'Request to your school for a letter or form',
    summary: 'Ask your school for a rural attendance letter, socioeconomic letter or academic prediction form.',
    usedFor: ['Auckland RRAS attendance letter', 'Otago Rural Origins and socioeconomic letters', 'JCU Prediction of Academic Achievement', 'AU rural school enrolment evidence'],
    length: 'Under 150 words',
    tips: [
      'Send it to the careers adviser or the principal\'s office, and copy your year-level coordinator.',
      'Give them the exact form or wording the university asks for, and the deadline.',
      'Ask early in Term 3: schools get many of these at once.',
    ],
    body: `Subject: Letter needed for my medicine application, due [date]

Dear [Careers Adviser / Principal],

I am applying for [Program] at [University] and need a [letter confirming my attendance at the school from [year] to [year] / Prediction of Academic Achievement form / socioeconomic eligibility letter] as part of the [pathway name].

The university needs it by [deadline], sent [to me / directly to the university at ___].

I have attached the university's form/instructions. The details they need are:
- Full name: [___]
- Date of birth: [___]
- Years attended: [___]
- Student ID: [___]

Thank you very much for your help.

[Your name], Year [__]`,
  },
];

export function findTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}
