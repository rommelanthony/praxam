import Nav from '@/components/Nav';
import { Footer } from '@/components/Sections';
import { pageMeta } from '@/lib/site/seo';
import { diagContext } from '@/lib/diagnostic/page-context';
import { pickInterviewDiagnostic } from '@/lib/diagnostic/interview-server';
import { isEdition } from '@/lib/mmi/content';
import DiagnosticInterview from './DiagnosticInterview';

export const dynamic = 'force-dynamic';

export const metadata = pageMeta({
  title: 'Free MMI and Casper-style interview diagnostic | PracXAM',
  description: 'A free 20-minute interview diagnostic: two timed MMI stations and two Casper-style scenarios, then a skills breakdown and a plan. Australia, New Zealand and UK. No account needed.',
  path: '/diagnostic/interview',
});

export default async function InterviewDiagnosticPage({ searchParams }: { searchParams: Promise<{ edition?: string }> }) {
  const { edition: raw } = await searchParams;
  const edition = isEdition(raw) ? raw : 'au';
  const ctx = await diagContext('interview');
  const items = pickInterviewDiagnostic(edition, ctx.signedIn);
  return (
    <>
      <Nav />
      <main className="min-h-[70vh]">
        <DiagnosticInterview key={edition} edition={edition} items={items} {...ctx} />
      </main>
      <Footer />
    </>
  );
}
