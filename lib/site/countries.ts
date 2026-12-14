import type { CountryCode } from '@/lib/guide/types';

// Indexable "medical schools in <country>" pages, built from the Pathway Planner data.
export type CountryPage = {
  slug: string;
  code: CountryCode;
  name: string;
  title: string;
  description: string;
  intro: string;
  faqs: { q: string; a: string }[];
};

export const COUNTRY_PAGES: CountryPage[] = [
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

// Indexable "dental schools in <country>" pages, from the dentistry programs in the planner data.
export const DENTAL_COUNTRY_PAGES: CountryPage[] = [
  {
    slug: 'australia',
    code: 'AU',
    name: 'Australia',
    title: 'Dental schools in Australia: ATAR, UCAT and interview requirements',
    description:
      'Dentistry and oral health in Australia for school leavers: Adelaide, Charles Sturt, Griffith, UQ and UWA, with minimum ATAR, UCAT ANZ use, interview format, key dates and links to each university\'s official page.',
    intro:
      'Five Australian universities use the UCAT ANZ for school-leaver dentistry: Adelaide, Charles Sturt, Griffith, UQ and UWA. Most add an interview, often an MMI, and ATAR cut-offs are among the highest of any course. Adelaide also uses the UCAT for its Bachelor of Oral Health.',
    faqs: [
      { q: 'Do you need the UCAT for dentistry in Australia?', a: 'For most school-leaver routes, yes: Adelaide, Charles Sturt, Griffith, UQ and UWA all use the UCAT ANZ. James Cook University selects without it, and Melbourne and Sydney run graduate-entry dentistry.' },
      { q: 'What ATAR do you need for dentistry?', a: 'UQ sets a minimum ATAR of 99 and UWA 98. Adelaide\'s minimum is 90, but it says the rank actually needed is usually much higher. Check each program in the table.' },
      { q: 'Is there an interview for dentistry?', a: 'Adelaide and UWA use multiple mini interviews, Charles Sturt uses a panel interview and Griffith a recorded online interview. UQ dentistry has no interview listed.' },
      { q: 'What is oral health?', a: 'Oral health therapists treat teeth and gums and promote oral health, but are not dentists. Adelaide\'s Bachelor of Oral Health uses the UCAT and an MMI, with a minimum selection rank of 70.' },
    ],
  },
  {
    slug: 'new-zealand',
    code: 'NZ',
    name: 'New Zealand',
    title: 'Dental school in New Zealand: Otago BDS entry requirements',
    description:
      'How to get into dentistry in New Zealand: Otago\'s BDS through Health Sciences First Year, the grades you need, the Zoom interview, equity pathways and key dates, with official links. No UCAT needed.',
    intro:
      'New Zealand has one dental school, at Otago. Most students apply after Health Sciences First Year, competing on first-year grades after a Zoom interview. Otago does not use the UCAT for dentistry, and there are graduate, alternative and equity pathways.',
    faqs: [
      { q: 'Do you need the UCAT for dentistry in New Zealand?', a: 'No. Otago removed the UCAT from dentistry admission. You still need it if you also apply for Otago medicine.' },
      { q: 'What grades do you need for Otago dentistry?', a: 'An average of at least 65% across your best seven HSFY papers, with no prescribed paper below 60%. Offers then go by academic score within each category.' },
      { q: 'Is there an interview for Otago dentistry?', a: 'Yes. About 350 applicants are interviewed over Zoom in late September or early October. The interview is pass or fail and is not weighted after that.' },
    ],
  },
  {
    slug: 'uk',
    code: 'UK',
    name: 'the UK',
    title: 'UK dental schools: A-level offers, UCAT and interview format',
    description:
      'Every UK dental school in one table: typical A-level offer, UCAT use, interview format and graduate-entry options across England, Scotland, Wales and Northern Ireland, with official links.',
    intro:
      'UK dentistry is applied for through UCAS by 15 October, a year before you start, and you can choose up to four dental schools. Nearly every school uses the UCAT, most interview (often by MMI), and typical offers are AAA to A*AA, usually with Chemistry and Biology.',
    faqs: [
      { q: 'What A-levels do you need for dentistry in the UK?', a: 'Typical offers range from AAA to A*AA, usually with Chemistry and Biology. Some schools accept a second science instead of one of them. Each school\'s offer is in the table.' },
      { q: 'How many dental schools can you apply to?', a: 'Up to four dentistry choices on your UCAS application, with a fifth choice for a different course if you want one.' },
      { q: 'Does UK dentistry use the UCAT?', a: 'Almost every UK dental school uses the UCAT. Some set thresholds (Queen Mary asks for the 4th decile or above), others rank applicants without a cut-off.' },
    ],
  },
];

export function findDentalCountryPage(slug: string) {
  return DENTAL_COUNTRY_PAGES.find((c) => c.slug === slug);
}
