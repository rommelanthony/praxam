// Medicine entry tests PracXAM covers. Add a new test here (status 'planned'
// first, then 'live' when it ships) and the landing page picks it up.
export type Track = {
  /** 'planned' tracks show on the landing page as coming later, with no sign-up link. */
  status: 'live' | 'planned';
  id: string;
  tag: string;
  title: string;
  blurb: string;
  points: string[];
  /** Parts of a live track that are still being built. Shown as 'coming'. */
  soon?: string[];
  /** Optional sub-groups, e.g. MMI and Casper inside Interview prep. */
  sections?: { label: string; points: string[] }[];
  cta: string;
};

export const TRACKS: Track[] = [
  {
    id: 'ucat',
    status: 'live',
    tag: '01 · UCAT',
    title: 'UCAT: build the skills, then prove them',
    blurb: 'A realistic UCAT experience. Learn how each question type works, train the skills underneath, then practise on realistic questions and full mocks under test conditions.',
    points: [
      'Skills the UCAT tests: reading speed, comprehension, mental maths, verbal reasoning, decision making and situational judgement',
      'Frameworks, tips and the know-how for every question type',
      'Realistic UCAT questions sourced from past papers, set out like the real test',
      'Full mocks under simulated test conditions, on official timings',
      'Answers that teach the method, so you can solve the next one like it',
      'Your mistakes come back until you fix them, and analytics show your weak spots',
    ],
    cta: 'Start UCAT practice',
  },
  {
    id: 'interviews',
    status: 'live',
    tag: '02 · Interview prep',
    title: 'Interviews: MMI and Casper-style',
    blurb: 'Be ready for any interview format and any question. Practise stations and questions sourced from past interviews, build answers you can adapt, and get feedback on every one.',
    points: [],
    sections: [
      {
        label: 'MMI',
        points: [
          'Every station type, sourced from past interviews: ethics, motivation, role-play, teamwork and current issues',
          'Frameworks and model answers that show what a strong answer looks like',
          'Build a bank of your own stories to adapt to any question',
          'Timed circuits, out loud or typed, with feedback on each answer',
          'Australian, New Zealand and UK editions',
        ],
      },
      {
        label: 'Casper',
        points: [
          'Video and typed scenarios on the official timings',
          'Example answers at four levels, so you can see what scores well',
          'Feedback on every answer',
          'Full and half-length sittings, plus a typing-speed drill',
        ],
      },
    ],
    cta: 'Start interview prep',
  },
  {
    id: 'skills',
    status: 'live',
    tag: '03 · Skills',
    title: 'Core skills trainers',
    blurb: 'The skills underneath the scores. Short daily drills that make you faster and more accurate across every test.',
    points: [
      'Speed reading: baseline test, pacer, chunking and scan modes',
      'Words-per-minute tracking with a comprehension check',
      'Mental maths, percentages, estimation and data tables for QR',
      'True, False or Can’t Tell, inference and evidence-finding drills for VR',
    ],
    cta: 'Start the skills trainers',
  },
  {
    id: 'gamsat',
    status: 'planned',
    tag: 'Next · GAMSAT',
    title: 'GAMSAT',
    blurb: 'Prep for graduate-entry medicine, with more entry tests to follow.',
    points: [],
    cta: '',
  },
];
