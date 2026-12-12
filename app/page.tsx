import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import { Stats, Tracks, Method, SampleSection, Regions, Faq, CtaBand, Footer } from '@/components/Sections';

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
        <Faq />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
