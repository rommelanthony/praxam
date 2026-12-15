import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import DemoVideo from '@/components/DemoVideo';
import JsonLd from '@/components/JsonLd';
import { Stats, Diagnostics, Tracks, Method, SampleSection, Regions, EntryGuide, Parents, HowWeMakeIt, Faq, CtaBand, Footer, HOME_FAQS } from '@/components/Sections';
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL, faqLd, pageMeta } from '@/lib/site/seo';

export const metadata = pageMeta({
  title: 'PracXAM — Medicine and dentistry entry prep: UCAT, MMI, Casper',
  description: DEFAULT_DESCRIPTION,
  path: '/',
});

const ORG_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    legalName: 'PracXAM Ltd',
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    email: 'hello@pracxam.com',
  },
  { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
  faqLd(HOME_FAQS),
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={ORG_LD} />
      <Nav />
      <main>
        <Hero />
        <DemoVideo />
        <Stats />
        <Diagnostics />
        <Tracks />
        <Method />
        <SampleSection />
        <Regions />
        <EntryGuide />
        <Parents />
        <HowWeMakeIt />
        <Faq />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
