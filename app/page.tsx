import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import { Stats, Tracks, Method, SampleSection, Regions, EntryGuide, Faq, CtaBand, Footer } from '@/components/Sections';

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Stats />
        <Tracks />
        <Method />
        <SampleSection />
        <Regions />
        <EntryGuide />
        <Faq />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
