import type { CountryCode } from '@/lib/guide/types';

// Indexable "medical schools in <country>" pages, built from the Pathway Planner data.
export const COUNTRY_PAGES: {
  slug: string;
  code: CountryCode;
  name: string;
  title: string;
  description: string;
  intro: string;
  faqs: { q: string; a: string }[];
}[] = [
  {
    slug: 'australia',
    code: 'AU',
    name: 'Australia',
    title: 'Medical schools in Australia: ATAR, UCAT, GAMSAT and interview requirements',
    description:
      'Every medical school in Australia in one table: undergraduate, provisional and graduate-entry programs, minimum ATAR, UCAT or GAMSAT, interview format, and links to each university\'s official page.',
    intro:
      'Australia has undergraduate medicine straight from school, provisional entry (a bachelor\'s with a guaranteed MD place) and graduate-entry MD programs. School leavers usually need the UCAT ANZ, a high ATAR and an interview. Graduate entry uses the GAMSAT and a GPA, mostly through GEMSAS.',
    faqs: [
      { q: 'What ATAR do you need for medicine in Australia?', a: 'Minimum selection ranks for undergraduate medicine are usually 90 or above, but offers in practice tend to go to students with ATARs in the high 90s, combined with the UCAT and interview. Check each school in the table: some set a lower minimum and rank mainly on UCAT and interview.' },
      { q: 'Do all Australian medical schools use the UCAT?', a: 'No. Most undergraduate and provisional programs use the UCAT ANZ. Graduate-entry programs use the GAMSAT, and a few programs use Casper or their own process.' },
      { q: 'Can you study medicine straight from school in Australia?', a: 'Yes. Several universities offer undergraduate or provisional-entry medicine for school leavers. The rest are graduate-entry, which needs a bachelor\'s degree first.' },
    ],
  },
  {
    slug: 'new-zealand',
    code: 'NZ',
    name: 'New Zealand',
    title: 'Medical schools in New Zealand: Auckland, Otago and Waikato entry requirements',
    description:
      'How to get into medicine in New Zealand: first-year entry at Auckland and Otago, graduate entry, Waikato\'s graduate program, UCAT ANZ, Casper, MMI and the grades you need, with official links.',
    intro:
      'New Zealand has three medical schools. At Auckland and Otago most students apply after a first year of health sciences or biomedical study, competing on first-year grades, a test and an interview. Waikato runs a graduate-entry program. Auckland and Otago also have rural, Māori and Pacific admission pathways.',
    faqs: [
      { q: 'How do you get into medicine in New Zealand?', a: 'Most students complete a first year of health sciences (Otago) or biomedical science or health science (Auckland), then apply with their first-year GPA, an admissions test and an interview. There are also graduate entry and special admission pathways.' },
      { q: 'Does Auckland still use the UCAT?', a: 'Auckland is moving from the UCAT to Casper: from 2028 entry, selection is Casper plus MMI. Check the school page for the year you apply.' },
      { q: 'Can international students study medicine in New Zealand?', a: 'Places for international students are very limited. Check each school\'s page for current rules.' },
    ],
  },
  {
    slug: 'uk',
    code: 'UK',
    name: 'the UK',
    title: 'UK medical schools: A-level offers, UCAT or GAMSAT and interview format',
    description:
      'Every UK medical school in one table: typical A-level offer, UCAT or GAMSAT, interview type (MMI or panel) and graduate-entry options, across England, Scotland, Wales and Northern Ireland, with official links.',
    intro:
      'UK medicine is applied for through UCAS, with a deadline in mid October, a year before you would start. Almost every school uses the UCAT (a few graduate-entry courses use the GAMSAT), most interview by MMI, and typical offers are A*AA to AAA, usually including Chemistry.',
    faqs: [
      { q: 'What A-levels do you need for medicine in the UK?', a: 'Typical offers range from AAA to A*AA, usually with Chemistry and often Biology. Each school\'s exact offer is in the table.' },
      { q: 'How many medical schools can you apply to in the UK?', a: 'Up to four medicine choices on your UCAS application, with a fifth choice for a non-medicine course if you want one.' },
      { q: 'When is the UCAS deadline for medicine?', a: 'Mid October, the year before you start. You sit the UCAT over the summer before that.' },
    ],
  },
];

export function findCountryPage(slug: string) {
  return COUNTRY_PAGES.find((c) => c.slug === slug);
}
