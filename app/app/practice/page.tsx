// Subtest picker — renders the four current UCAT subtests as tiles (Abstract
// Reasoning left the UCAT in 2025 and is hidden). Tiles show per-user
// progress for free users (X/N used, N = live free rows) and switch to a locked
// variant (LockedTile) once the user has used all 10 free questions in
// that subtest. Pro users see the original "{total} questions / {free} free"
// footer with no progress indicator.
import Link from 'next/link';
import { db } from '@/db';
import { questions } from '@/db/schema';
import { sql } from 'drizzle-orm';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import {
  freeAnsweredToday,
} from '@/lib/questions/gating';
import { LockedTile } from '@/components/practice/LockedTile';
import { excludeHiddenFlags } from '@/lib/questions/filters';
import { planFor } from '@/lib/billing/access';
import { FREE_UCAT_PER_DAY } from '@/lib/billing/limits';

export const metadata = { title: 'Practice — PracXAM' };
export const dynamic = 'force-dynamic';

const SUBTESTS = [
  { slug: 'verbal-reasoning',       key: 'verbal_reasoning',       name: 'Verbal Reasoning',       blurb: 'Read a passage, evaluate statements.' },
  { slug: 'decision-making',        key: 'decision_making',        name: 'Decision Making',        blurb: 'Logic, syllogisms, probability.' },
  { slug: 'quantitative-reasoning', key: 'quantitative_reasoning', name: 'Quantitative Reasoning', blurb: 'Tables, charts, GCSE-level maths.' },
  { slug: 'situational-judgement',  key: 'situational_judgement',  name: 'Situational Judgement',  blurb: 'Medical-ethics scenarios.' },
] as const;

async function getCounts() {
  const rows = await db
    .select({
      subtest: questions.subtest,
      total: sql<number>`count(*)::int`,
      free: sql<number>`count(*) filter (where ${questions.isFree})::int`,
    })
    .from(questions)
    .where(excludeHiddenFlags(questions.flags))
    .groupBy(questions.subtest);
  return Object.fromEntries(rows.map((r) => [r.subtest, r]));
}

export default async function PracticePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null; // middleware should redirect; defensive

  const profile = await getOrCreateProfile(user.id, user.email!);
  const plan = planFor(profile, 'ucat');
  const counts = await getCounts();
  // Free plan: one shared daily allowance across all subtests.
  const usedToday = plan === 'free' ? await freeAnsweredToday(user.id) : 0;
  const leftToday = Math.max(0, FREE_UCAT_PER_DAY - usedToday);

  return (
    <div className="container-px py-12 max-w-4xl">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-teal-deep mb-2">Practice</p>
      <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-bold tracking-tight text-navy mb-2">
        Pick a subtest.
      </h1>
      <p className="text-ink-soft text-lg mb-10">Questions come in passage sets, like the real test, and are graded as you go.</p>

      <div className="grid sm:grid-cols-2 gap-4">
        {SUBTESTS.map((s) => {
          const c = counts[s.key] || { total: 0, free: 0 };
          const isLocked = plan === 'free' && leftToday === 0;

          if (isLocked) {
            return (
              <LockedTile
                key={s.slug}
                name={s.name}
                blurb={s.blurb}
                subtestKey={s.key}
                freeLimit={FREE_UCAT_PER_DAY}
              />
            );
          }

          return (
            <Link
              key={s.slug}
              href={`/app/practice/${s.slug}`}
              className="bg-surface border border-line rounded-lg p-6 hover:border-teal-soft hover:shadow-md transition-all"
            >
              <h3 className="text-[1.15rem] font-bold text-navy mb-1.5">{s.name}</h3>
              <p className="text-[14px] text-ink-soft mb-4">{s.blurb}</p>
              <div className="flex items-center justify-between text-[13px] font-mono tabular-nums">
                {plan === 'free' ? (
                  <>
                    <span className="text-ink-muted">{leftToday} free left today</span>
                    <span className="text-teal-deep">Practice →</span>
                  </>
                ) : (
                  <>
                    <span className="text-ink-muted">{c.total} questions</span>
                    <span className="text-teal-deep">Practice →</span>
                  </>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <p className="mt-10 text-[14px] text-ink-muted">
        {plan === 'free'
          ? `Free plan: ${FREE_UCAT_PER_DAY} questions a day across all subtests, served as full passages. A UCAT Pass unlocks the full bank, unlimited.`
          : 'Your pass includes the full bank, unlimited.'}
      </p>
    </div>
  );
}
