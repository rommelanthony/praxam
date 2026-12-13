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
  cta: string;
};

export const TRACKS: Track[] = [
  {
    id: 'ucat',
    status: 'live',
    tag: '01 · UCAT',
    title: 'The UCAT, all four subtests',
    blurb: 'Verbal Reasoning, Decision Making, Quantitative Reasoning and Situational Judgement, set out the way the real test sets them out.',
    points: [
      'Passage sets, not single questions',
      'Timed mode with the on-screen calculator',
      'Full mocks with official section timings',
      'Retry my misses, topic analytics and weak-spot drills',
      'Speed-reading trainer for VR',
    ],
    cta: 'Start UCAT practice',
  },
  {
    id: 'interviews',
    status: 'live',
    tag: '02 · MMI',
    title: 'Multiple mini interviews',
    blurb: 'Stations across ethics, communication, motivation, teamwork and data, with separate New Zealand and Australian editions.',
    points: [
      'Timed circuits with prep and answer clocks',
      'Answer out loud or type; get feedback on structure',
      'Drills: spot the type, strong or weak, follow-up ladder',
      'Story bank for your own experiences',
      'Answer guides with what strong answers cover',
    ],
    cta: 'Try an MMI station',
  },
  {
    id: 'casper',
    status: 'live',
    tag: '03 · Casper',
    title: 'Casper-style situational test',
    blurb: 'Video and typed scenarios on the same clock as the real thing, with example responses at four levels so you can see what good looks like.',
    points: [
      'Video: 2 questions, 1 minute each',
      'Typed: 2 questions, 3.5 minutes for both',
      'Full and half-length practice sittings',
      'Feedback against the nine competencies',
      'Typing-speed drill',
    ],
    cta: 'Try a Casper scenario',
  },
  {
    id: 'skills',
    status: 'live',
    tag: '04 · Skills',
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
