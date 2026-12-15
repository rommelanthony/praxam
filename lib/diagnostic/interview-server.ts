// Picks the interview diagnostic's stations and scenarios. Server-only, so the
// full station and scenario banks never ship to the browser.
//
// Two MMI stations (one ethics, one motivation, insight, teamwork or
// communication) and two typed Casper-style scenarios with different
// competencies. Picks rotate weekly (seeded), like the UCAT diagnostic, so the
// diagnostic can't be reloaded to page through the bank. Model answers and
// strong exemplars are only sent to signed-in students.
import 'server-only';
import { createHash } from 'node:crypto';
import { getBank, practicePreset, stationCourses, type Edition, type Station } from '@/lib/mmi/content';
import { FRAMEWORKS } from '@/lib/mmi/frameworks';
import { COMPETENCIES, getScenarios, type Scenario } from '@/lib/casper/content';
import { TIMING } from '@/lib/casper/format';
import { weekSeed } from './seed';
import { CASPER_SKILL, MMI_SKILL, type DiagItem } from './interview';

const ETHICS = /ethic|moral/i;
const PERSONAL = /motivation|insight|career|personal|teamwork|communication|values/i;
const CULTURAL = /māori|maori|aboriginal|torres/i;

const rank = (seed: string, id: string) => createHash('md5').update(`${seed}:${id}`).digest('hex');
const seeded = <T extends { id: string }>(xs: T[], seed: string) => [...xs].sort((a, b) => rank(seed, a.id).localeCompare(rank(seed, b.id)));

function mmiItem(st: Station, edition: Edition, withModel: boolean): DiagItem {
  const bank = getBank(edition);
  const preset = practicePreset(edition);
  const attrs = st.attributes.filter((a) => bank.attributes[a]);
  const fw = st.guide ? FRAMEWORKS[st.guide.type] : undefined;
  return {
    id: `mmi:${edition}:${st.id}`,
    kind: 'mmi',
    title: st.title,
    scene: st.scenario,
    questions: [st.question],
    table: st.table,
    prepS: preset.prepS,
    // Capped at 3 minutes so the whole diagnostic stays short.
    answerS: Math.min(preset.responseS, 180),
    whatItTests: st.guide?.whatItTests,
    checks: st.guide
      ? st.guide.goodLooksLike.map((g) => ({ text: g.point, skills: [MMI_SKILL[g.attribute] ?? 'problem'] }))
      : st.keyPoints.map((p) => ({ text: p, skills: attrs.map((a) => MMI_SKILL[a]).filter(Boolean) })),
    rate: [
      ...attrs.map((a) => ({ key: a, label: bank.attributes[a].label, skill: MMI_SKILL[a], levels: bank.attributes[a].levels })),
      ...(attrs.includes('comm') ? [] : [{ key: 'comm', label: bank.attributes.comm.label, skill: MMI_SKILL.comm, levels: bank.attributes.comm.levels }]),
    ],
    model: withModel && st.guide
      ? { label: fw ? `Model answer · ${fw.label} framework: ${fw.oneLiner}` : 'Model answer', text: st.guide.modelAnswer, notes: st.guide.pitfalls.map((p) => `Pitfall: ${p}`) }
      : null,
  };
}

function casperItem(sc: Scenario, withModel: boolean): DiagItem {
  const strong = sc.exemplars?.find((e) => e.level === 'strong');
  return {
    id: `casper:${sc.id}`,
    kind: 'casper',
    title: sc.title,
    scene: sc.scene,
    role: sc.role,
    questions: [...sc.questions],
    prepS: TIMING.typed.reflectS,
    answerS: TIMING.typed.answerS,
    checks: sc.keyPoints.flat().map((p) => ({ text: p, skills: sc.competencies.map((c) => CASPER_SKILL[c]) })),
    rate: sc.competencies.map((c) => ({ key: c, label: COMPETENCIES[c].label, skill: CASPER_SKILL[c], levels: COMPETENCIES[c].levels })),
    model: withModel && strong
      ? { label: 'A strong answer', text: strong.answers.map((a, i) => `${i + 1}. ${a}`).join('\n\n'), notes: [strong.why, ...sc.guide.pitfalls.map((p) => `Pitfall: ${p}`)] }
      : null,
  };
}

export function pickInterviewDiagnostic(edition: Edition, withModel: boolean, now = new Date()): DiagItem[] {
  const seed = `${weekSeed(now)}:${edition}`;
  const pool = getBank(edition, { staging: false }).stations.filter(
    (s) => s.status === 'live' && s.style === 'core' && s.guide && stationCourses(s).includes('medicine') && !CULTURAL.test(s.domain),
  );
  const ethics = seeded(pool.filter((s) => ETHICS.test(s.domain)), seed)[0];
  const personal = seeded(pool.filter((s) => PERSONAL.test(s.domain) && !ETHICS.test(s.domain)), seed)[0];
  const stations = [ethics, personal].filter((s): s is Station => !!s);

  const typed = seeded(getScenarios({ staging: false }).filter((s) => s.format === 'typed'), seed);
  const first = typed.find((s) => s.kind === 'interpersonal') ?? typed[0];
  const second = typed.find((s) => s !== first && s.kind !== first?.kind && s.competencies.some((c) => !first?.competencies.includes(c))) ?? typed.find((s) => s !== first);
  const scenarios = [first, second].filter((s): s is Scenario => !!s);

  return [...stations.map((s) => mmiItem(s, edition, withModel)), ...scenarios.map((s) => casperItem(s, withModel))];
}
