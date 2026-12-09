// Plain data for the "study this station" view: the station's framework, plus its guide if written.
// Pure; safe on client and server.
import type { Edition, Station } from '../content';
import { FRAMEWORKS } from '../frameworks';
import { stationType, typeLabel } from './types';

export type StudyData = {
  typeLabel: string;
  oneLiner: string;
  timePlan: string;
  steps: Array<{ key: string; label: string; ask: string; say: string | null }>;
  whatItTests: string | null;
  goodLooksLike: string[];
  modelAnswer: string | null;
  pitfalls: string[];
  followUps: string[];
  practice: Array<{ prompt: string; twist: string }>;
};

export function studyData(st: Station, edition: Edition): StudyData | null {
  const t = stationType(st);
  if (!t) return null;
  const f = FRAMEWORKS[t];
  const g = st.guide?.type === t ? st.guide : undefined;
  return {
    typeLabel: typeLabel(t, edition),
    oneLiner: f.oneLiner,
    timePlan: f.timePlan,
    steps: f.steps.map((s) => ({ key: s.key, label: s.label, ask: s.ask, say: g?.steps.find((x) => x.key === s.key)?.say ?? null })),
    whatItTests: g?.whatItTests ?? null,
    goodLooksLike: g ? g.goodLooksLike.map((x) => x.point) : st.keyPoints,
    modelAnswer: g?.modelAnswer ?? null,
    pitfalls: g?.pitfalls ?? [],
    followUps: g?.followUps ?? [],
    practice: g?.practice ?? [],
  };
}
