import Nav from '@/components/Nav';
import { Diagnostics, Footer } from '@/components/Sections';
import { pageMeta } from '@/lib/site/seo';

export const metadata = pageMeta({
  title: 'Free UCAT and interview diagnostics | PracXAM',
  description: 'Two free diagnostics for medicine and dentistry applicants: a timed UCAT sample with results by topic, and an MMI and Casper-style interview skills check. About 20 minutes each, no account needed.',
  path: '/diagnostic',
});

export default function DiagnosticHub() {
  return (
    <>
      <Nav />
      <main>
        <Diagnostics asPage />
      </main>
      <Footer />
    </>
  );
}
