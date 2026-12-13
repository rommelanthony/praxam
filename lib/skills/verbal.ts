// Verbal skills trainer: drills for UCAT VR logic beyond reading speed.
// - True / False / Can't Tell: generated quantifier, comparison, "only", date and
//   correlation items (each key follows from a fixed rule), plus hand-written passages.
// - Qualifiers: pick the one statement a sentence supports.
// - Find the evidence: tap the sentence that settles a claim (keyword scanning).
// - Inference: which statement is best supported by a short passage.
import type { DrillDef, Rng, SkillItem } from './types';
import { int, pick, shuffle, withKey } from './rng';

let seq = 0;
const nid = (k: string) => `${k}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

export const TFC = ['True', 'False', "Can't tell"] as const;
type Verdict = 0 | 1 | 2; // index into TFC

// ------------------------------------------------------------ quantifier logic
export type Q = 'all' | 'most' | 'some' | 'none' | 'notAll';

/**
 * KEY[passage][claim]: what a claim with quantifier `claim` is, given only a
 * passage sentence with quantifier `passage` about the same group and property.
 * UCAT convention: "some" means at least one (it does not imply "not all"),
 * "most" means more than half, and the group is not empty.
 */
export const KEY: Record<Q, Record<Q, Verdict>> = {
  all:    { all: 0, most: 0, some: 0, none: 1, notAll: 1 },
  most:   { all: 2, most: 0, some: 0, none: 1, notAll: 2 },
  some:   { all: 2, most: 2, some: 0, none: 1, notAll: 2 },
  none:   { all: 1, most: 1, some: 1, none: 0, notAll: 0 },
  notAll: { all: 1, most: 2, some: 2, none: 2, notAll: 0 },
};

const WHY: Record<Q, Record<Q, string>> = {
  all: {
    all: 'The passage says the same thing.',
    most: 'If all of them do, more than half do.',
    some: 'If all of them do, at least some do.',
    none: '"All" directly contradicts "none".',
    notAll: '"All" directly contradicts "not all".',
  },
  most: {
    all: '"Most" means more than half. It leaves open whether every one does.',
    most: 'The passage says the same thing.',
    some: 'More than half is certainly at least some.',
    none: 'If most do, it cannot be that none do.',
    notAll: '"Most" does not tell you whether the rest do or not, so you cannot say some do not.',
  },
  some: {
    all: '"Some" means at least one. It could be a few or every one, so you cannot tell.',
    most: '"Some" gives no proportion, so you cannot tell whether it is more than half.',
    some: 'The passage says the same thing.',
    none: 'If some do, it is false that none do.',
    notAll: '"Some" does not rule out "all", so you cannot tell whether any do not.',
  },
  none: {
    all: 'None do, so "all" is false.',
    most: 'None do, so "most" is false.',
    some: 'None do, so "some" is false.',
    none: 'The passage says the same thing.',
    notAll: 'If none do, then certainly not all do.',
  },
  notAll: {
    all: '"Not all" directly contradicts "all".',
    most: '"Not all" could mean almost all or almost none, so you cannot tell about "most".',
    some: '"Not all" could still mean none at all, so you cannot tell whether some do.',
    none: '"Not all" could mean nearly all, so you cannot tell whether none do.',
    notAll: 'The passage says the same thing.',
  },
};

type Frame = { lead: string; group: string; pred: string };
// pred must read after "All of the <group> ..." and after "None of the <group> ...".
const FRAMES: Frame[] = [
  { lead: 'A hospital audit looked at its ward nurses.', group: 'nurses surveyed', pred: 'had completed the new sepsis training' },
  { lead: 'A study followed a group of marathon runners.', group: 'runners in the study', pred: 'finished the race in under four hours' },
  { lead: 'A council reviewed the town’s cafés last year.', group: 'cafés inspected', pred: 'passed the food safety check' },
  { lead: 'A school surveyed its final-year students.', group: 'students who replied', pred: 'planned to study a health degree' },
  { lead: 'An ecologist recorded the trees in a reserve.', group: 'trees recorded', pred: 'were native species' },
  { lead: 'A museum catalogued its new donations.', group: 'donated paintings', pred: 'were painted before 1900' },
  { lead: 'Researchers tested a set of water samples.', group: 'samples tested', pred: 'met the drinking water standard' },
  { lead: 'A clinic checked its patients’ records.', group: 'patients checked', pred: 'were up to date with their vaccinations' },
  { lead: 'A charity reviewed its volunteers.', group: 'volunteers', pred: 'had a current first-aid certificate' },
  { lead: 'An airline reported on its flights in March.', group: 'flights that month', pred: 'left on time' },
  { lead: 'A publisher looked at last year’s titles.', group: 'titles published', pred: 'sold more than 5,000 copies' },
  { lead: 'A farm co-op inspected members’ orchards.', group: 'orchards inspected', pred: 'used organic methods' },
  { lead: 'A trial enrolled adults with asthma.', group: 'trial participants', pred: 'used an inhaler daily' },
  { lead: 'A city counted electric buses on its routes.', group: 'buses in the fleet', pred: 'were bought after 2020' },
];

function quant(q: Q, f: Frame, cap = true): string {
  const g = f.group, p = f.pred;
  const s = {
    all: `all of the ${g} ${p}`,
    most: `most of the ${g} ${p}`,
    some: `some of the ${g} ${p}`,
    none: `none of the ${g} ${p}`,
    notAll: `not all of the ${g} ${p}`,
  }[q];
  return cap ? s[0].toUpperCase() + s.slice(1) + '.' : s;
}

const Q_ALL: Q[] = ['all', 'most', 'some', 'none', 'notAll'];

function quantTfc(rng: Rng): SkillItem {
  const f = pick(rng, FRAMES);
  const pq = pick(rng, Q_ALL);
  // Lean towards claims that differ from the passage; identical claims are too easy.
  const cq = pick(rng, Q_ALL.filter((q) => q !== pq || rng() < 0.15));
  const v = KEY[pq][cq];
  return {
    id: nid('tq'), topic: 'Quantifiers',
    context: `${f.lead} ${quant(pq, f)}`,
    prompt: quant(cq, f),
    options: [...TFC], answerIndex: v,
    explain: `${TFC[v]}. ${WHY[pq][cq]}`,
  };
}

// Comparison chains: A > B > C. Claims about A vs C, C vs A, or an unmentioned D.
const CHAINS = [
  { thing: 'hospitals', names: ['St Clair', 'Westmere', 'Kingsland', 'Ashby'], rel: 'has more beds than', inv: 'has fewer beds than' },
  { thing: 'mountains', names: ['Mt Tara', 'Mt Rua', 'Mt Hine', 'Mt Ora'], rel: 'is taller than', inv: 'is shorter than' },
  { thing: 'trial drugs', names: ['Drug P', 'Drug Q', 'Drug R', 'Drug S'], rel: 'lowered blood pressure more than', inv: 'lowered blood pressure less than' },
  { thing: 'runners', names: ['Mia', 'Tom', 'Ana', 'Raj'], rel: 'finished ahead of', inv: 'finished behind' },
];
function chainTfc(rng: Rng): SkillItem {
  const c = pick(rng, CHAINS);
  const [a, b, x, d] = shuffle(rng, c.names);
  const ctx = `Of the ${c.thing} compared, ${a} ${c.rel} ${b}, and ${b} ${c.rel} ${x}.`;
  const kind = int(rng, 0, 3);
  const claims: [string, Verdict, string][] = [
    [`${a} ${c.rel} ${x}.`, 0, `${a} is above ${b}, which is above ${x}, so ${a} is above ${x}.`],
    [`${x} ${c.rel} ${a}.`, 1, `The chain puts ${a} above ${x}, so the reverse is false.`],
    [`${a} ${c.rel} ${d}.`, 2, `${d} is not mentioned, so you cannot place it.`],
    [`${x} ${c.inv} ${b}.`, 0, `"${b} ${c.rel} ${x}" says the same thing the other way round.`],
  ];
  const [claim, v, why] = claims[kind];
  return { id: nid('tc'), topic: 'Comparisons', context: ctx, prompt: claim, options: [...TFC], answerIndex: v, explain: `${TFC[v]}. ${why}` };
}

// "Only" rules: only X can Y.
const ONLY = [
  { x: 'registered pharmacists', y: 'dispense this medicine', z: 'pharmacy assistants', w: 'every registered pharmacist' },
  { x: 'members', y: 'book the squash courts', z: 'visitors', w: 'every member' },
  { x: 'final-year students', y: 'apply for the elective', z: 'second-year students', w: 'every final-year student' },
  { x: 'staff with a security pass', y: 'enter the lab', z: 'cleaners without a pass', w: 'every staff member with a pass' },
];
function onlyTfc(rng: Rng): SkillItem {
  const o = pick(rng, ONLY);
  const ctx = `Under the new policy, only ${o.x} can ${o.y}.`;
  const kind = int(rng, 0, 2);
  const claims: [string, Verdict, string][] = [
    [`${o.w[0].toUpperCase() + o.w.slice(1)} can ${o.y}.`, 2, '"Only X can" means nobody else can. It does not say every X can (there may be other conditions).'],
    [`${o.z[0].toUpperCase() + o.z.slice(1)} can ${o.y}.`, 1, `Only ${o.x} can, and ${o.z} are not ${o.x}.`],
    [`Anyone who can ${o.y} is one of the ${o.x}.`, 0, 'This is exactly what "only" means: being one of them is required.'],
  ];
  const [claim, v, why] = claims[kind];
  return { id: nid('to'), topic: '"Only"', context: ctx, prompt: claim, options: [...TFC], answerIndex: v, explain: `${TFC[v]}. ${why}` };
}

// Dates and arithmetic in the text.
function dateTfc(rng: Rng): SkillItem {
  const thing = pick(rng, ['The hospital', 'The medical school', 'The research institute', 'The library']);
  const y0 = int(rng, 1905, 1975), gap = int(rng, 8, 30);
  const ctx = `${thing} opened in ${y0}. It doubled in size ${gap} years later and moved to a new site in ${y0 + gap + int(rng, 5, 25)}.`;
  const kind = int(rng, 0, 2);
  const off = pick(rng, [-10, -5, 5, 10]);
  const claims: [string, Verdict, string][] = [
    [`${thing} doubled in size in ${y0 + gap}.`, 0, `${y0} + ${gap} = ${y0 + gap}.`],
    [`${thing} doubled in size in ${y0 + gap + off}.`, 1, `${y0} + ${gap} = ${y0 + gap}, not ${y0 + gap + off}.`],
    [`${thing} was bigger after the move than before it.`, 2, 'The passage says nothing about its size after the move.'],
  ];
  const [claim, v, why] = claims[kind];
  return { id: nid('td'), topic: 'Dates and numbers', context: ctx, prompt: claim, options: [...TFC], answerIndex: v, explain: `${TFC[v]}. ${why}` };
}

// Correlation vs causation.
const CORR = [
  { who: 'people who slept fewer than six hours', what: 'catch a cold after exposure to the virus' },
  { who: 'children who ate breakfast', what: 'score well on morning tests' },
  { who: 'patients who walked daily', what: 'be readmitted within a year', lower: true },
  { who: 'students who studied in groups', what: 'pass the exam' },
  { who: 'workers who cycled to work', what: 'take sick days', lower: true },
];
function corrTfc(rng: Rng): SkillItem {
  const c = pick(rng, CORR);
  const more = c.lower ? 'less' : 'more';
  const other = c.lower ? 'more' : 'less';
  const ctx = `In a large observational study, ${c.who} were ${more} likely to ${c.what} than those who did not.`;
  const kind = int(rng, 0, 2);
  const claims: [string, Verdict, string][] = [
    [`The study shows that this habit causes people to be ${more} likely to ${c.what}.`, 2, 'An observational study shows a link, not a cause. Something else could explain both.'],
    [`In the study, ${c.who} were ${other} likely to ${c.what}.`, 1, `The passage says ${more} likely, so ${other} likely is false.`],
    [`Every one of the ${c.who} went on to ${c.what}.`, 2, `"${more[0].toUpperCase() + more.slice(1)} likely" is about rates, not every individual.`],
  ];
  const [claim, v, why] = claims[kind];
  return { id: nid('tr'), topic: 'Cause and link', context: ctx, prompt: claim, options: [...TFC], answerIndex: v, explain: `${TFC[v]}. ${why}` };
}

// ------------------------------------------------- hand-written passages
// Each passage has claims keyed to True/False/Can't tell. For True and False
// claims, `ev` is the index of the sentence that settles it.
type Claim = { c: string; v: Verdict; ev?: number; why: string };
type Passage = { title: string; s: string[]; claims: Claim[] };

export const PASSAGES: Passage[] = [
  {
    title: 'Hand hygiene',
    s: [
      'In the 1840s, Ignaz Semmelweis noticed that one maternity clinic in Vienna had far higher death rates than another.',
      'The first clinic was staffed by doctors and medical students, the second by midwives.',
      'He suspected that doctors were carrying material from autopsies to the delivery ward.',
      'After he required hand washing with chlorinated lime, deaths in the first clinic fell sharply.',
      'Many of his colleagues rejected his ideas, and he left Vienna a few years later.',
    ],
    claims: [
      { c: 'The second clinic was staffed by midwives.', v: 0, ev: 1, why: 'Sentence 2 says so directly.' },
      { c: 'Semmelweis introduced hand washing with soap and water.', v: 1, ev: 3, why: 'The passage says chlorinated lime, not soap and water.' },
      { c: 'Semmelweis left Vienna because his ideas were rejected.', v: 2, why: 'Both facts are stated, but the passage never links them as cause and effect.' },
      { c: 'All of his colleagues rejected his ideas.', v: 2, why: '"Many" rejected them; that does not tell you about all.' },
    ],
  },
  {
    title: 'Kākāpō',
    s: [
      'The kākāpō is a large, flightless parrot found only in New Zealand.',
      'Its numbers fell to around 50 birds in the 1990s, mainly because of introduced predators such as stoats and cats.',
      'Surviving birds were moved to predator-free offshore islands.',
      'The species breeds only in years when certain trees, such as rimu, produce heavy crops of fruit.',
      'By 2022 the population had risen to over 250.',
    ],
    claims: [
      { c: 'The kākāpō cannot fly.', v: 0, ev: 0, why: 'Sentence 1 calls it flightless.' },
      { c: 'Kākāpō breed every year.', v: 1, ev: 3, why: 'They breed only in heavy fruiting years.' },
      { c: 'Stoats were the single biggest cause of the decline.', v: 2, why: 'Stoats and cats are given as examples of introduced predators; no ranking is given.' },
      { c: 'The population more than quadrupled between the 1990s and 2022.', v: 0, ev: 4, why: 'Around 50 to over 250 is more than four times as many.' },
    ],
  },
  {
    title: 'Antibiotic resistance',
    s: [
      'Bacteria can become resistant to antibiotics through random mutations or by acquiring genes from other bacteria.',
      'When an antibiotic is used, susceptible bacteria die while resistant ones survive and multiply.',
      'Overuse in human medicine and in farming speeds this process up.',
      'Some resistant infections now have very few effective treatments left.',
      'New classes of antibiotics have been discovered only rarely since the 1980s.',
    ],
    claims: [
      { c: 'Using antibiotics in farming can contribute to resistance.', v: 0, ev: 2, why: 'Sentence 3 names farming as speeding up the process.' },
      { c: 'Resistance only arises through mutation.', v: 1, ev: 0, why: 'Bacteria can also acquire genes from other bacteria.' },
      { c: 'No new class of antibiotic has been found since the 1980s.', v: 1, ev: 4, why: '"Only rarely" means some have been found.' },
      { c: 'Most resistant infections can no longer be treated.', v: 2, why: 'The passage says some have very few treatments left; it gives no proportion.' },
    ],
  },
  {
    title: 'Sleep and memory',
    s: [
      'Sleep appears to play an important part in turning new experiences into long-term memories.',
      'In one experiment, participants learnt word pairs in the evening.',
      'Half slept normally, while the other half were kept awake overnight.',
      'Two days later, after both groups had recovered with a full night of sleep, those who had slept after learning recalled more pairs.',
      'The researchers noted that the sample was small and drawn from a single university.',
    ],
    claims: [
      { c: 'The two groups were tested on the morning after learning.', v: 1, ev: 3, why: 'They were tested two days later.' },
      { c: 'The sleep-deprived group had a full night of sleep before the test.', v: 0, ev: 3, why: 'Both groups recovered with a full night of sleep.' },
      { c: 'The results apply to people of all ages.', v: 2, why: 'The sample came from one university; the passage does not say who else it applies to.' },
      { c: 'Participants learnt the word pairs in the morning.', v: 1, ev: 1, why: 'They learnt them in the evening.' },
    ],
  },
  {
    title: 'Rural doctors',
    s: [
      'Rural areas in Australia have fewer doctors per head of population than major cities.',
      'Several medical schools now give extra weight to applicants from rural backgrounds.',
      'Studies suggest that doctors who grew up in the country are more likely to work there after graduating.',
      'Placements in rural hospitals during training are also linked to later rural practice.',
      'Even so, shortages remain in many remote towns.',
    ],
    claims: [
      { c: 'Every Australian medical school favours rural applicants.', v: 2, why: '"Several" schools do; nothing is said about the rest.' },
      { c: 'Rural areas have more doctors per head than cities.', v: 1, ev: 0, why: 'They have fewer.' },
      { c: 'Rural placements cause graduates to choose rural practice.', v: 2, why: 'The passage says placements are linked to rural practice, not that they cause it.' },
      { c: 'Some remote towns still have doctor shortages.', v: 0, ev: 4, why: 'Shortages remain in many remote towns, so certainly some.' },
    ],
  },
  {
    title: 'Plastic recycling',
    s: [
      'Most plastic ever made has not been recycled.',
      'Many plastics lose quality each time they are recycled, so they can only be reprocessed a few times.',
      'Clear PET bottles are among the easiest plastics to recycle.',
      'Mixed or dirty plastics are often sent to landfill because sorting them costs too much.',
      'Some countries now charge producers for the packaging they put on the market.',
    ],
    claims: [
      { c: 'Less than half of all plastic made has been recycled.', v: 0, ev: 0, why: 'If most has not been recycled, less than half has.' },
      { c: 'Clear PET bottles are the easiest plastic to recycle.', v: 2, why: 'They are "among the easiest"; another plastic could be easier.' },
      { c: 'All plastics can be recycled indefinitely.', v: 1, ev: 1, why: 'Many can be reprocessed only a few times.' },
      { c: 'Producer charges have reduced packaging waste.', v: 2, why: 'The passage says some countries charge producers, not what effect it has had.' },
    ],
  },
  {
    title: 'The placebo effect',
    s: [
      'A placebo is a treatment with no active ingredient, such as a sugar pill.',
      'Patients given a placebo sometimes report real improvements, especially in pain and nausea.',
      'Clinical trials compare new drugs with a placebo so that this effect can be separated from the drug’s own effect.',
      'In a double-blind trial, neither the patients nor the researchers giving the treatment know who receives the placebo.',
    ],
    claims: [
      { c: 'In a double-blind trial, the researchers giving treatment know which patients receive the placebo.', v: 1, ev: 3, why: 'Neither patients nor those giving treatment know.' },
      { c: 'Placebos always improve pain.', v: 1, ev: 1, why: 'Improvements are reported "sometimes", not always.' },
      { c: 'A sugar pill can be used as a placebo.', v: 0, ev: 0, why: 'Sentence 1 gives a sugar pill as an example.' },
      { c: 'Placebos work better for pain than for any other symptom.', v: 2, why: 'Pain and nausea are mentioned "especially", but no ranking against every symptom is given.' },
    ],
  },
  {
    title: 'Te reo Māori',
    s: [
      'Te reo Māori became an official language of New Zealand in 1987.',
      'In the decades before that, many Māori children were discouraged from speaking it at school.',
      'Kōhanga reo, early childhood centres run in te reo, began in 1982.',
      'The number of people who can hold a conversation in te reo has grown in recent census counts.',
    ],
    claims: [
      { c: 'Kōhanga reo started before te reo Māori became an official language.', v: 0, ev: 2, why: '1982 is before 1987.' },
      { c: 'Te reo Māori became an official language in 1982.', v: 1, ev: 0, why: 'It became official in 1987.' },
      { c: 'Kōhanga reo caused the growth in te reo speakers.', v: 2, why: 'Both are mentioned, but no causal link is stated.' },
      { c: 'Most people in New Zealand can now hold a conversation in te reo.', v: 2, why: 'The number has grown, but no proportion is given.' },
    ],
  },
  {
    title: 'Coral bleaching',
    s: [
      'Corals get much of their energy from tiny algae that live inside their tissues.',
      'When water stays unusually warm for several weeks, corals can expel these algae and turn white.',
      'Bleached corals are not dead, but they are starving and more likely to die.',
      'If temperatures return to normal quickly, many corals recover.',
    ],
    claims: [
      { c: 'A bleached coral is dead.', v: 1, ev: 2, why: 'Sentence 3 says bleached corals are not dead.' },
      { c: 'Corals rely only on algae for energy.', v: 2, why: 'They get "much" of their energy from algae; the rest is not described.' },
      { c: 'One unusually warm day is enough to bleach coral.', v: 2, why: 'The passage describes several weeks of warmth. It does not say whether one day could do it.' },
      { c: 'Some bleached corals can recover.', v: 0, ev: 3, why: 'Many recover if temperatures return to normal quickly.' },
    ],
  },
  {
    title: 'Telehealth',
    s: [
      'Use of video and phone consultations rose sharply in 2020.',
      'Patients in remote areas valued not having to travel long distances.',
      'However, some conditions still need a physical examination.',
      'Older patients were less likely than younger patients to use video consultations.',
    ],
    claims: [
      { c: 'No older patients used video consultations.', v: 2, why: 'They were less likely to, which does not mean none did.' },
      { c: 'Every condition can be managed by telehealth.', v: 1, ev: 2, why: 'Some conditions still need a physical examination.' },
      { c: 'Younger patients were more likely than older patients to use video consultations.', v: 0, ev: 3, why: 'This is sentence 4 said the other way round.' },
      { c: 'Telehealth use fell in 2020.', v: 1, ev: 0, why: 'It rose sharply.' },
    ],
  },
  {
    title: 'Blood donation',
    s: [
      'A standard whole-blood donation is about 470 mL.',
      'Donors must wait at least twelve weeks between whole-blood donations.',
      'Plasma can be donated more often, because the red cells are returned to the donor.',
      'Type O negative red cells can be given to patients of any blood group, which makes them valuable in emergencies.',
    ],
    claims: [
      { c: 'A person can give whole blood every month.', v: 1, ev: 1, why: 'They must wait at least twelve weeks.' },
      { c: 'O negative is the most common blood type.', v: 2, why: 'The passage says nothing about how common it is.' },
      { c: 'In plasma donation, the donor’s red cells are given back.', v: 0, ev: 2, why: 'Sentence 3 says so.' },
      { c: 'O negative red cells can be given to a patient with type A blood.', v: 0, ev: 3, why: 'They can be given to patients of any blood group.' },
    ],
  },
  {
    title: 'Bridge design',
    s: [
      'Suspension bridges hang their deck from cables slung between tall towers.',
      'They can span longer distances than any other type of bridge.',
      'Early suspension bridges were sometimes damaged by wind because their decks were too flexible.',
      'Modern designs test deck shapes in wind tunnels before construction.',
    ],
    claims: [
      { c: 'Suspension bridges can span the longest distances of any bridge type.', v: 0, ev: 1, why: 'Sentence 2 says longer than any other type.' },
      { c: 'All early suspension bridges were damaged by wind.', v: 2, why: '"Sometimes damaged" does not tell you about all of them.' },
      { c: 'Modern suspension bridges are never damaged by wind.', v: 2, why: 'Wind-tunnel testing is described, but no claim about outcomes is made.' },
      { c: 'Suspension bridge decks rest on columns from the river bed.', v: 1, ev: 0, why: 'The deck hangs from cables.' },
    ],
  },
];

function curatedTfc(rng: Rng): SkillItem {
  const p = pick(rng, PASSAGES);
  const c = pick(rng, p.claims);
  return { id: nid('tp'), topic: 'Passages', sentences: p.s, prompt: c.c, options: [...TFC], answerIndex: c.v, explain: `${TFC[c.v]}. ${c.why}` };
}

function tfc(rng: Rng): SkillItem {
  const r = rng();
  if (r < 0.35) return curatedTfc(rng);
  if (r < 0.65) return quantTfc(rng);
  return pick(rng, [chainTfc, onlyTfc, dateTfc, corrTfc])(rng);
}

// --------------------------------------------------------------- qualifiers
function qualifier(rng: Rng): SkillItem {
  const f = pick(rng, FRAMES);
  const pq = pick(rng, Q_ALL);
  const trues = Q_ALL.filter((q) => KEY[pq][q] === 0 && q !== pq);
  const others = Q_ALL.filter((q) => KEY[pq][q] !== 0);
  if (trues.length === 0 || others.length < 2) return qualifier(rng);
  const t = pick(rng, trues);
  const ds = shuffle(rng, others).slice(0, 3).map((q) => quant(q, f));
  const { options, answerIndex } = withKey(rng, quant(t, f), ds);
  const notes = others.map((q) => `"${quant(q, f, false).split(' of the ')[0]}" is ${TFC[KEY[pq][q]].toLowerCase()}`);
  return {
    id: nid('ql'), topic: `"${pq === 'notAll' ? 'Not all' : pq[0].toUpperCase() + pq.slice(1)}"`,
    context: `${f.lead} ${quant(pq, f)}`,
    prompt: 'Which statement must be true?',
    options, answerIndex,
    explain: `${WHY[pq][t]} The others: ${notes.join('; ')}.`,
  };
}

// --------------------------------------------------------- find the evidence
function evidence(rng: Rng): SkillItem {
  const p = pick(rng, PASSAGES);
  const c = pick(rng, p.claims.filter((x) => x.ev !== undefined));
  return {
    id: nid('ev'), topic: c.v === 0 ? 'Proves it' : 'Disproves it',
    sentences: p.s, answerIndex: c.ev!,
    prompt: c.c,
    explain: `Sentence ${c.ev! + 1} settles it: the claim is ${TFC[c.v].toLowerCase()}. ${c.why}`,
  };
}

// ---------------------------------------------------------------- inference
type Inf = { s: string; q?: string; right: string; wrong: [string, string, string]; why: string };
export const INFERENCES: Inf[] = [
  {
    s: 'The new clinic opened in March. Since then, waiting times at the town’s emergency department have fallen, although the number of people living in the town has risen slightly.',
    right: 'Waiting times fell even though the population grew.',
    wrong: ['The new clinic caused waiting times to fall.', 'The emergency department hired more staff in March.', 'Fewer people now live in the town.'],
    why: 'Both facts are stated. The clinic may have helped, but the passage does not say it caused the fall.',
  },
  {
    s: 'Every applicant who was offered a place had sat the interview. Jo was not offered a place.',
    q: 'Which of these must be true?',
    right: 'Being interviewed did not guarantee an offer, or Jo was not interviewed.',
    wrong: ['Jo did not sit the interview.', 'Jo sat the interview.', 'Everyone who sat the interview was offered a place.'],
    why: 'Interview is needed for an offer, but the passage does not say it is enough. Jo might or might not have been interviewed.',
  },
  {
    s: 'The museum is free on weekdays. On weekends there is a $10 charge, except for children under 12, who are always free.',
    right: 'A 9-year-old can visit on a Saturday without paying.',
    wrong: ['Adults never pay to visit the museum.', 'The museum is closed on weekends.', 'A 14-year-old pays $10 on a Tuesday.'],
    why: 'Under-12s are always free, including weekends. Weekdays are free for everyone, so a 14-year-old pays nothing on Tuesday.',
  },
  {
    s: 'The survey was sent to 2,000 nurses. 400 replied, and three-quarters of those who replied said they felt burnt out.',
    right: '300 of the nurses who replied said they felt burnt out.',
    wrong: ['Three-quarters of all nurses feel burnt out.', '1,500 nurses said they felt burnt out.', 'Most of the 2,000 nurses replied to the survey.'],
    why: '¾ of 400 = 300. The result covers only those who replied, a fifth of those surveyed, so it cannot be applied to all nurses.',
  },
  {
    s: 'The author argues that the city should invest in bike lanes rather than wider roads. She points out that wider roads have tended to fill up with more traffic within a few years.',
    right: 'The author thinks wider roads are not a lasting fix for congestion.',
    wrong: ['The author does not drive a car.', 'Bike lanes have been shown to remove all congestion.', 'The city has already built bike lanes.'],
    why: 'She says wider roads fill up again, which implies they do not solve congestion for long. The other options add facts that are not in the passage.',
  },
  {
    s: 'In the trial, the new drug lowered blood pressure more than the standard drug did. However, more patients on the new drug stopped taking it because of side effects.',
    right: 'The new drug was more effective but less well tolerated in the trial.',
    wrong: ['The new drug should replace the standard drug.', 'The standard drug has no side effects.', 'Most patients on the new drug stopped taking it.'],
    why: 'This sums up both findings without adding anything. "More patients stopped" is a comparison, not "most".',
  },
  {
    s: 'Tickets for the concert sold out within an hour. The organisers have added a second show the following night.',
    right: 'Demand for tickets exceeded the first show’s capacity.',
    wrong: ['The second show will also sell out within an hour.', 'The first show was moved to the following night.', 'Ticket prices for the second show are higher.'],
    why: 'Selling out fast and adding a second show both point to demand above capacity. The rest is speculation.',
  },
  {
    s: 'Most of the hospital’s junior doctors work more than 50 hours a week. None of the hospital’s senior consultants do.',
    right: 'Some junior doctors work longer weeks than every senior consultant.',
    wrong: ['All junior doctors work more than 50 hours a week.', 'Senior consultants work fewer than 40 hours a week.', 'Junior doctors are paid overtime.'],
    why: 'At least some juniors work over 50 hours, and no consultant does, so those juniors work longer than every consultant.',
  },
  {
    s: 'Bees visit flowers to collect nectar and pollen. As they move between flowers, pollen sticks to their bodies and is carried to other plants of the same kind.',
    right: 'Bees can help plants to be pollinated.',
    wrong: ['Bees visit flowers in order to pollinate them.', 'Plants cannot be pollinated without bees.', 'Bees only visit one kind of flower.'],
    why: 'Pollen is carried between plants as a side effect. The passage says bees visit for nectar and pollen, not to pollinate, and does not say bees are the only pollinators.',
  },
  {
    s: 'The policy applies to all permanent staff. Contractors are covered by their own agreements, which may differ.',
    right: 'The policy might not apply in the same way to contractors.',
    wrong: ['Contractors have no agreements.', 'The policy is worse than the contractors’ agreements.', 'The policy does not apply to any staff.'],
    why: 'Contractors are under separate agreements that "may differ". That supports "might not apply in the same way", and nothing stronger.',
  },
  {
    s: 'Since the speed limit near the school was lowered, the number of crashes on that road has halved. Traffic volume on the road has stayed about the same.',
    right: 'The fall in crashes is not explained by less traffic.',
    wrong: ['Lower speed limits always halve crashes.', 'No crashes happened after the change.', 'Drivers now avoid the road near the school.'],
    why: 'Traffic stayed about the same, so less traffic cannot account for the drop. The passage does not generalise to all roads.',
  },
  {
    s: 'Over half of the students who used the free tutoring passed the exam. Fewer than half of those who did not use it passed.',
    right: 'The pass rate was higher among students who used tutoring.',
    wrong: ['The tutoring caused students to pass.', 'Most students used the free tutoring.', 'Every student who used tutoring passed.'],
    why: 'Over half versus under half: a higher pass rate. Whether tutoring caused it, or keener students chose tutoring, is not shown.',
  },
];

function inference(rng: Rng): SkillItem {
  const it = pick(rng, INFERENCES);
  const { options, answerIndex } = withKey(rng, it.right, it.wrong);
  return { id: nid('in'), topic: 'Inference', context: it.s, prompt: it.q ?? 'Which statement is best supported by the passage?', options, answerIndex, explain: it.why };
}

export const VERBAL_DRILLS: DrillDef[] = [
  { id: 'tfc', title: 'True, False or Can’t Tell', blurb: 'Decide what the text proves, disproves or leaves open. Quantifiers, comparisons, "only", dates and cause vs link.', targetSec: 15, forTest: 'VR', answer: 'choice', make: tfc },
  { id: 'qualifiers', title: 'Strength words', blurb: 'All, most, some, none, not all. Pick the one statement the sentence guarantees.', targetSec: 12, forTest: 'VR · DM', answer: 'choice', make: qualifier },
  { id: 'evidence', title: 'Find the evidence', blurb: 'Scan for the keyword and tap the sentence that proves or disproves the claim.', targetSec: 12, forTest: 'VR', answer: 'sentence', make: evidence },
  { id: 'inference', title: 'Inference', blurb: 'Choose what a short passage supports without adding outside facts.', targetSec: 30, forTest: 'VR · DM', answer: 'choice', sprintSec: 120, make: inference },
];
