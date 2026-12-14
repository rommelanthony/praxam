import Nav from '@/components/Nav';
import { Footer } from '@/components/Sections';

// Public, indexable guides: UCAT and subtests, MMI, Casper, medical schools by country.
export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main>{children}</main>
      <Footer />
    </>
  );
}
