// Content for the public, indexable exam guides (/ucat, /ucat/[subtest], /mmi, /casper).
// Format facts were checked against ucat.edu.au, ucat.ac.uk and Acuity Insights in Dec 2026.
// If a test changes its format, update the figures here and LAST_CHECKED.

export const LAST_CHECKED = '2026-12-14';

export type Mini = {
  label: string;
  stem: string;
  passage?: string;
  options: string[];
  answer: number;
  why: string;
};

export type Subtest = {
  slug: string;
  name: string;
  short: string;
  questions: number;
  minutes: number;
  perQuestion: string;
  scoring: string;
  tests: string;
  intro: string;
  types: { t: string; d: string }[];
  tips: string[];
  mistakes: string[];
  sample?: Mini;
  faqs: { q: string; a: string }[];
  title: string;
  description: string;
};

export const UCAT_SOURCES = [
  { label: 'UCAT ANZ: test format', url: 'https://www.ucat.edu.au/ucat-anz/test-format/' },
  { label: 'UCAT (UK): test format and scoring', url: 'https://www.ucat.ac.uk/ucat/test-format/' },
];

export const SUBTESTS: Subtest[] = [
  {
    slug: 'verbal-reasoning',
    name: 'Verbal Reasoning',
    short: 'VR',
    questions: 44,
    minutes: 22,
    perQuestion: 'about 30 seconds',
    scoring: 'Scaled 300–900. One mark per question.',
    tests: 'how well you read dense passages quickly and judge what they do and do not say.',
    intro:
      'Verbal Reasoning gives you 11 passages, each with 4 questions, and about 30 seconds a question. It is the subtest most people find hardest to finish, so speed of reading and of finding the right line matters as much as comprehension.',
    types: [
      { t: 'True / False / Can\'t Tell', d: 'Decide whether a statement follows from the passage. "Can\'t Tell" means the passage does not give enough to decide, not that you are unsure.' },
      { t: 'Four-option questions', d: 'Pick the statement best supported by the passage, the one that is not supported, or what the author most likely believes.' },
    ],
    tips: [
      'Read the question first, then scan the passage for its key words. You rarely have time to read the whole passage.',
      'Use only the passage. Your own knowledge, even if true, is not evidence.',
      'Watch absolute words such as "all", "never" and "only". A passage that says "most" does not support "all".',
      'Flag and move on after about 45 seconds. Every question is worth the same.',
    ],
    mistakes: [
      'Choosing False when the passage is silent (that is Can\'t Tell).',
      'Reading every passage from start to finish and running out of time.',
      'Bringing in outside facts.',
    ],
    faqs: [
      { q: 'How many questions are in UCAT Verbal Reasoning?', a: '44 questions in 22 minutes: 11 passages with 4 questions each. That is about 30 seconds a question.' },
      { q: 'What is the difference between False and Can\'t Tell?', a: 'False means the passage says the opposite. Can\'t Tell means the passage does not give enough information to decide either way.' },
      { q: 'How do I get faster at Verbal Reasoning?', a: 'Practise reading the question first and scanning for key words, and train reading speed separately. Timed sets of one or two passages a day work better than occasional long sessions.' },
    ],
    title: 'UCAT Verbal Reasoning: format, timing, tips and free practice',
    description:
      'UCAT Verbal Reasoning explained: 44 questions in 22 minutes, True/False/Can\'t Tell and four-option questions, how to stop running out of time, and free timed practice for UCAT ANZ and UK.',
  },
  {
    slug: 'decision-making',
    name: 'Decision Making',
    short: 'DM',
    questions: 35,
    minutes: 37,
    perQuestion: 'about 1 minute',
    scoring: 'Scaled 300–900. Multi-statement (Yes/No) questions earn 2, 1 or 0 marks.',
    tests: 'logic, interpreting data and arguments, and reasoning with probability.',
    intro:
      'Decision Making has 35 questions in 37 minutes. Some are single-answer, others ask you to place Yes or No against five statements, which earns 2 marks if all five are right and 1 mark if four are. An on-screen calculator is available.',
    types: [
      { t: 'Logical puzzles', d: 'Work out an arrangement or order from a set of clues. A quick diagram helps.' },
      { t: 'Syllogisms', d: 'Decide which conclusions must follow from statements such as "All… / Some… / No…".' },
      { t: 'Interpreting information', d: 'Judge which conclusions follow from a passage, table or chart.' },
      { t: 'Recognising assumptions', d: 'Choose the strongest argument for or against a proposal.' },
      { t: 'Venn diagrams', d: 'Read overlapping groups, or pick the diagram that fits the description.' },
      { t: 'Probabilistic reasoning', d: 'Use simple probability to decide whether a conclusion is justified.' },
    ],
    tips: [
      'For syllogisms, a conclusion must be true in every case, not just likely. Draw the circles.',
      'In "strongest argument" questions, the best answer is relevant, directly addresses the question and does not rely on an exaggerated claim.',
      'Leave long logic puzzles for the end if they will take more than two minutes.',
      'Always answer. There is no penalty for a wrong answer.',
    ],
    mistakes: [
      'Treating "Some A are B" as meaning "Some A are not B".',
      'Spending four minutes on one puzzle.',
      'Using real-world knowledge in place of the information given.',
    ],
    sample: {
      label: 'Decision Making · Syllogism',
      stem: 'All of the nurses on Ward 7 have completed sepsis training. Some staff who have completed sepsis training work night shifts. Which conclusion follows?',
      options: [
        'All nurses on Ward 7 work night shifts.',
        'Some nurses on Ward 7 work night shifts.',
        'Some staff who work night shifts have completed sepsis training.',
        'No nurse on Ward 7 works night shifts.',
      ],
      answer: 2,
      why: 'If some trained staff work nights, then some night-shift staff are trained: "some" works both ways. Nothing tells us whether the trained night staff include any Ward 7 nurses, so B and D cannot be concluded, and A goes far beyond the statements.',
    },
    faqs: [
      { q: 'How many questions are in UCAT Decision Making?', a: '35 questions in 37 minutes, so just over a minute each.' },
      { q: 'How are Yes/No questions marked in Decision Making?', a: 'Multi-statement questions earn 2 marks if all five answers are right, 1 mark if four are right, and 0 otherwise.' },
      { q: 'Is there a calculator in Decision Making?', a: 'Yes. The same on-screen calculator as Quantitative Reasoning is available.' },
    ],
    title: 'UCAT Decision Making: question types, scoring, tips and free practice',
    description:
      'UCAT Decision Making explained: 35 questions in 37 minutes, syllogisms, logic puzzles, Venn diagrams, strongest argument and probability, partial-credit Yes/No marking, plus a free sample question.',
  },
  {
    slug: 'quantitative-reasoning',
    name: 'Quantitative Reasoning',
    short: 'QR',
    questions: 36,
    minutes: 26,
    perQuestion: 'about 43 seconds',
    scoring: 'Scaled 300–900. One mark per question.',
    tests: 'whether you can pull the right numbers from tables and charts and work with them fast.',
    intro:
      'Quantitative Reasoning has 36 questions in 26 minutes, mostly in sets that share one table, chart or scenario. The maths is school level (percentages, ratios, rates, averages, unit conversions). The challenge is speed and using the on-screen calculator well.',
    types: [
      { t: 'Data sets', d: 'Several questions share one table or chart. Spend a few seconds understanding the units and headings first.' },
      { t: 'Standalone problems', d: 'One-off questions such as speed, distance and time, or best-value comparisons.' },
    ],
    tips: [
      'Learn the keyboard shortcuts for the on-screen calculator; clicking is slow.',
      'Estimate before you calculate. Often only one option is close.',
      'Check units: minutes vs hours, per cent vs percentage points.',
      'Skip a long multi-step question and come back. Each question is worth one mark.',
    ],
    mistakes: [
      'Misreading which row or column a figure comes from.',
      'Doing percentage change from the wrong base.',
      'Using the calculator for sums you could estimate in your head.',
    ],
    sample: {
      label: 'Quantitative Reasoning',
      stem: 'A clinic sees 240 patients in one week. 35% of them are under 18, and 1 in 4 of the under-18 patients are seen for asthma. How many under-18 patients were seen for asthma?',
      options: ['18', '21', '24', '60', '84'],
      answer: 1,
      why: '35% of 240 is 84 under-18 patients. One in four of 84 is 21. 84 is the number of under-18s, and 60 is a quarter of all patients, both common traps.',
    },
    faqs: [
      { q: 'How many questions are in UCAT Quantitative Reasoning?', a: '36 questions in 26 minutes, about 43 seconds each.' },
      { q: 'What maths do I need for UCAT QR?', a: 'School-level maths: percentages, ratios, fractions, averages, rates, areas and unit conversions. No advanced algebra.' },
      { q: 'Can I use a calculator?', a: 'Yes, a basic on-screen calculator. Practise with one like it, using the keyboard.' },
    ],
    title: 'UCAT Quantitative Reasoning: format, maths you need, tips and free practice',
    description:
      'UCAT Quantitative Reasoning explained: 36 questions in 26 minutes, the school maths it tests, using the on-screen calculator fast, common traps, and a free sample question.',
  },
  {
    slug: 'situational-judgement',
    name: 'Situational Judgement',
    short: 'SJ',
    questions: 69,
    minutes: 26,
    perQuestion: 'about 23 seconds',
    scoring: 'UCAT ANZ: scaled 300–900. UCAT (UK): Band 1 (best) to Band 4. Near-miss answers earn partial credit.',
    tests: 'how you judge real situations in medicine: integrity, teamwork, patient safety and putting patients first.',
    intro:
      'Situational Judgement has 69 questions in 26 minutes. Each scenario, usually set around medical or dental students, is followed by several responses you rate for how appropriate or how important they are. Some questions ask for the most and least appropriate action.',
    types: [
      { t: 'Appropriateness', d: 'Rate a response from Very appropriate to Very inappropriate.' },
      { t: 'Importance', d: 'Rate how important a factor is when deciding what to do.' },
      { t: 'Most and least appropriate', d: 'Pick the best and worst of three options.' },
    ],
    tips: [
      'Patient safety comes first, then honesty, then respect for colleagues and your own learning.',
      'Good responses deal with the problem directly and early, at the lowest level that will work, and escalate when needed.',
      'Know Good Medical Practice (UK) or the medical students\' code of conduct for your country.',
      'Move fast. Your first instinct, checked against those principles, is usually right.',
    ],
    mistakes: [
      'Going straight to a senior when talking to the person first would solve it.',
      'Choosing a response that ignores a patient-safety risk to avoid conflict.',
      'Rating a sensible but incomplete action as "very" inappropriate.',
    ],
    sample: {
      label: 'Situational Judgement · Appropriateness',
      stem: 'On a ward placement, Mia, a medical student, sees another student photograph a patient\'s chart on his personal phone "to study from later". How appropriate is it for Mia to raise it with him privately straight away?',
      options: ['Very appropriate', 'Appropriate, but not ideal', 'Inappropriate, but not awful', 'Very inappropriate'],
      answer: 0,
      why: 'Patient information on a personal phone is a confidentiality breach. Speaking to him privately and promptly lets him delete it and gives him the chance to put it right himself. If he refuses, Mia should then tell their supervisor.',
    },
    faqs: [
      { q: 'How many questions are in UCAT Situational Judgement?', a: '69 questions in 26 minutes, about 23 seconds each.' },
      { q: 'How is Situational Judgement scored?', a: 'In UCAT ANZ it is a scaled score from 300 to 900. In the UK it is reported as Band 1 (best) to Band 4. Answers close to the correct one earn partial credit.' },
      { q: 'Can you prepare for Situational Judgement?', a: 'Yes. Learn the principles medical schools expect (patient safety, honesty, teamwork, escalation) and practise applying them quickly to scenarios.' },
    ],
    title: 'UCAT Situational Judgement: scoring, principles, tips and free practice',
    description:
      'UCAT Situational Judgement explained: 69 questions in 26 minutes, appropriateness and importance ratings, ANZ scaled scores vs UK bands, the principles that score well, and a free sample question.',
  },
];

export function findSubtest(slug: string) {
  return SUBTESTS.find((s) => s.slug === slug);
}

export const UCAT_FAQS = [
  { q: 'What is the UCAT?', a: 'The University Clinical Aptitude Test is a 2-hour computer-based admissions test used by most undergraduate medicine and dentistry courses in the UK, Australia and New Zealand. It has four subtests: Verbal Reasoning, Decision Making, Quantitative Reasoning and Situational Judgement.' },
  { q: 'Is UCAT ANZ different from the UK UCAT?', a: 'The four subtests and timings are the same. The difference is in dates, fees and how Situational Judgement is reported: a scaled score in UCAT ANZ and a Band 1 to 4 in the UK.' },
  { q: 'Is Abstract Reasoning still in the UCAT?', a: 'No. Abstract Reasoning was removed from 2025, so the test now has four subtests.' },
  { q: 'How is the UCAT scored?', a: 'Verbal Reasoning, Decision Making and Quantitative Reasoning are each scaled from 300 to 900, for a total of 900 to 2700. Situational Judgement is scored separately.' },
  { q: 'How long should I prepare for the UCAT?', a: 'Most students do best with 8 to 12 weeks of steady practice: short daily timed sets, then full mocks in the last few weeks.' },
];

export const MMI_FAQS = [
  { q: 'What is an MMI?', a: 'A multiple mini interview is a series of short stations, usually 5 to 10 minutes each, each run by a different interviewer and testing a different quality, such as ethical reasoning, communication or motivation for medicine.' },
  { q: 'Which medical schools use MMIs?', a: 'Most medical schools in Australia, New Zealand and the UK use an MMI or a similar structured interview. The Pathway Planner lists the interview format for each school.' },
  { q: 'How do I prepare for an MMI?', a: 'Practise answering out loud under time, using a simple structure for each station type, and get feedback. Know your own experiences well enough to tell them as short stories.' },
  { q: 'What kinds of MMI stations are there?', a: 'Common types are ethical scenarios, role-plays, motivation and insight into medicine, teamwork tasks, data or picture interpretation, and current issues in healthcare.' },
];

export const CASPER_FAQS = [
  { q: 'What is Casper?', a: 'Casper is an online situational judgement test run by Acuity Insights. You watch or read scenarios and respond by video and in writing. It assesses qualities such as empathy, ethics, communication and professionalism.' },
  { q: 'What is the Casper format?', a: 'In the current cycle: 11 scenarios. 4 video-response scenarios (2 questions, 1 minute each) then 7 typed-response scenarios (2 questions, 3.5 minutes for both). It takes about 65 to 85 minutes.' },
  { q: 'Which medical schools use Casper?', a: 'In Australia and New Zealand, several programs use Casper; the University of Auckland weights it heavily from 2028 entry. Check each school in the Pathway Planner.' },
  { q: 'Can you prepare for Casper?', a: 'You can. Practise typing clear, structured answers in 3.5 minutes, practise speaking to camera for a minute, and learn to consider every side of a scenario before you decide.' },
];
