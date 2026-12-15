import Nav from '@/components/Nav';
import { Footer } from '@/components/Sections';
import { pageMeta } from '@/lib/site/seo';
import { diagContext } from '@/lib/diagnostic/page-context';
import { DIAG_MINUTES, DIAG_TOTAL } from '@/lib/diagnostic/ucat';
import DiagnosticUcat from './DiagnosticUcat';

export const dynamic = 'force-dynamic';

export const metadata = pageMeta({
  title: 'Free UCAT diagnostic: find your weak spots | PracXAM',
  description: `A free ${DIAG_MINUTES}-minute UCAT diagnostic: ${DIAG_TOTAL} timed questions across Verbal Reasoning, Decision Making, Quantitative Reasoning and Situational Judgement, with results by topic and a plan. No account needed.`,
  path: '/diagnostic/ucat',
});

export default async function UcatDiagnosticPage() {
  const ctx = await diagContext('ucat');
  return (
    <>
      <Nav />
      <main className="min-h-[70vh]">
        <DiagnosticUcat {...ctx} />
      </main>
      <Footer />
    </>
  );
}
