// Shared shapes for the QR and VR skill trainers (/app/training/quant, /verbal).
// Items are generated in the browser (lib/skills/quant.ts, verbal.ts) or drawn
// from small hand-written sets; nothing is read from the question bank.

export type TableData = {
  caption: string;
  columns: string[];          // header row, first column label included
  rows: (string | number)[][];
  note?: string;
};

export type SkillItem = {
  id: string;
  /** Short context shown above the prompt (passage or set-up). */
  context?: string;
  /** Context split into sentences that can be clicked (evidence drill). */
  sentences?: string[];
  table?: TableData;
  prompt: string;
  /** Multiple choice: option texts. Omit for typed numeric answers. */
  options?: string[];
  /** Index into options (MC) or sentences (evidence drill). */
  answerIndex?: number;
  /** Typed numeric answer and the tolerance accepted (absolute). */
  answerValue?: number;
  tolerance?: number;
  /** Units or hint shown next to a typed answer box. */
  unit?: string;
  explain: string;
  /** Short tag for the results breakdown (e.g. "% change"). */
  topic: string;
};

export type DrillDef = {
  id: string;
  title: string;
  blurb: string;
  /** Seconds per item a strong candidate should aim for. */
  targetSec: number;
  /** Shown on the drill card: what the drill trains for. */
  forTest: string;
  /** Answer mode drives the runner UI. */
  answer: 'choice' | 'number' | 'sentence';
  /** Sprint length in seconds (default 60). Longer for slow, multi-step drills. */
  sprintSec?: number;
  /** Offer the on-screen calculator. */
  calculator?: boolean;
  make: (rng: Rng) => SkillItem;
};

export type Rng = () => number;
