// AI practice feedback for one Casper-style scenario (both answers together).
// Reuses the MMI provider plumbing (Anthropic or OpenAI, JSON reply, one retry).
import 'server-only';
import type { CasperAnswer, CasperFeedback } from '@/db/schema';
import { completeJson } from '@/lib/mmi/feedback';
import { COMPETENCIES, bandOf, type Scenario } from './content';
import { buildPrompt, cleanFeedback } from './prompt';

export { buildPrompt, cleanFeedback };

export async function generateCasperFeedback(sc: Scenario, answers: CasperAnswer[]): Promise<CasperFeedback> {
  const fb = await completeJson(buildPrompt(sc, answers), (raw) => cleanFeedback(raw, sc.competencies));
  return { ...fb, band: bandOf(fb.scores) };
}

export function competencyLabel(k: string): string {
  return COMPETENCIES[k as keyof typeof COMPETENCIES]?.label ?? k;
}
