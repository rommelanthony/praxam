// Hand-picked experience ideas for AU and NZ medicine applicants, by region.
// Curated, not scraped: every entry links to the organisation's own page.
// Ages, checks and intakes change, so the copy says "check" rather than
// promising a place. Last checked 13 Dec 2026.
import type { CategoryKey, QualityKey, RegionKey } from './types';

export const OPPS_LAST_CHECKED = '13 Dec 2026';

export type Opportunity = {
  id: string;
  name: string;
  /** 'au' / 'nz' = anywhere in that country; otherwise the listed regions. */
  where: 'au' | 'nz' | RegionKey[];
  category: CategoryKey;
  qualities: QualityKey[];
  what: string;
  /** Plain-language catch: age, checks, intake, cost. */
  catch: string;
  /** Only set where the organisation states it clearly. */
  minAge?: number;
  /** Mostly for uni students (graduate-entry applicants). */
  uni?: boolean;
  url: string;
};

export const OPPORTUNITIES: Opportunity[] = [
  // ── Australia, national ──────────────────────────────────────────────
  { id: 'stjohn-au', name: 'St John Ambulance youth (cadets)', where: 'au', category: 'first_aid', qualities: ['teamwork', 'insight', 'leadership'], what: 'First aid training, then first aid duty at public events. Older cadets can take leadership roles in their division.', catch: 'Run by divisions in each state; ages and fees vary. Commit to regular meetings.', url: 'https://youth.stjohn.org.au/' },
  { id: 'sls-au', name: 'Surf Life Saving club patrols', where: 'au', category: 'first_aid', qualities: ['teamwork', 'resilience', 'insight'], what: 'Bronze Medallion training, then beach patrols with first aid and rescue.', catch: 'Needs a swim test and a patrol commitment each season.', url: 'https://www.surflifesaving.com.au/' },
  { id: 'redcross-au', name: 'Australian Red Cross', where: 'au', category: 'community', qualities: ['community', 'empathy'], what: 'Community programs such as social support, emergency services and blood donor centres.', catch: 'Many roles are 18+; some take younger volunteers. Police check usually needed.', url: 'https://www.redcross.org.au/' },
  { id: 'acvvs', name: 'Aged Care Volunteer Visitors Scheme', where: 'au', category: 'aged_care', qualities: ['empathy', 'community', 'insight'], what: 'Regular visits to an older person who is lonely, in aged care or at home. Government-funded, run by local organisations.', catch: 'You commit to visiting the same person regularly. Checks and training through the local auspice.', url: 'https://www.health.gov.au/our-work/aged-care-volunteer-visitors-scheme-acvvs/volunteer' },
  { id: 'rda-au', name: 'Riding for the Disabled (RDA)', where: 'au', category: 'disability', qualities: ['empathy', 'community', 'teamwork'], what: 'Help riders with disability during sessions: leading horses, side-walking, encouraging.', catch: 'Weekly sessions at local centres. The link is one example listing (Carine, WA); search your area for others.', url: 'https://www.volunteer.com.au/volunteering-organisations/43/riding-for-the-disabled-association-of-wa-carine' },
  { id: 'campquality', name: 'Camp Quality', where: 'au', category: 'disability', qualities: ['empathy', 'resilience', 'teamwork'], what: 'Companion to a child affected by cancer on camps and family days.', catch: 'Usually for adults; check the age rule and training dates.', minAge: 18, url: 'https://www.campquality.org.au/how-you-can-help/volunteer/' },
  { id: 'lifeline', name: 'Lifeline crisis supporter', where: 'au', category: 'community', qualities: ['empathy', 'resilience', 'insight'], what: 'Phone or text support for people in crisis, after a long training course.', catch: 'Adults only, months of training and regular shifts. Best for gap-year or uni applicants.', minAge: 18, url: 'https://lifeline.org.au/get-involved/crisis-supporter-volunteering' },
  { id: 'dofe-au', name: "Duke of Ed (Award)", where: 'au', category: 'community', qualities: ['resilience', 'community', 'leadership'], what: 'Structured service, skill, physical and expedition goals, over 6 to 18 months.', catch: 'Counts as a frame, not an experience. Your service section is what interviewers ask about.', url: 'https://dukeofed.com.au/' },
  { id: 'nysf', name: 'National Youth Science Forum', where: 'au', category: 'research', qualities: ['insight', 'teamwork'], what: 'A program for Year 12 students: labs, research visits and talks, including health and medical science.', catch: 'Apply in Year 11. There is a fee; equity support may be available.', url: 'https://www.nysf.edu.au/' },
  { id: 'nrhsn', name: 'Rural health clubs (NRHSN)', where: 'au', category: 'rural_health', qualities: ['insight', 'community', 'cultural'], what: 'University rural health clubs run rural trips, skills nights and high-school outreach days.', catch: 'Membership is for uni students. School students meet them at outreach days.', uni: true, url: 'https://www.nrhsn.org.au/' },
  { id: 'govolunteer', name: 'GoVolunteer search', where: 'au', category: 'community', qualities: ['community', 'empathy'], what: 'Volunteering Australia’s search. Filter by suburb, age and cause (health, aged care, disability).', catch: 'A search, not a program. Look for regular weekly roles over one-off events.', url: 'https://govolunteer.com.au/' },
  { id: 'seek-au-health', name: 'Health volunteering listings', where: 'au', category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Hospital, hospice and health charity roles listed by suburb.', catch: 'Many hospital roles are 18+. Check each listing.', url: 'https://www.volunteer.com.au/health-volunteering' },

  // ── Australia, by state ──────────────────────────────────────────────
  { id: 'schn', name: "Sydney Children's Hospitals Network volunteers", where: ['nsw'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Ward, play and family support roles at Randwick and Westmead children’s hospitals.', catch: 'Working With Children Check and set intakes. Check the age rule.', url: 'https://www.schn.health.nsw.gov.au/about/support-us/become-volunteer' },
  { id: 'rpa', name: 'RPA Hospital volunteer programs', where: ['nsw'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Patient support and wayfinding roles at Royal Prince Alfred, Sydney.', catch: 'Checks and orientation first; regular shifts expected.', url: 'https://slhd.health.nsw.gov.au/rpa/patients-visitors/volunteer-programs' },
  { id: 'rch', name: "Royal Children's Hospital volunteers", where: ['vic'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Family and ward support roles at RCH Melbourne.', catch: 'See the FAQ for age, checks and commitment.', url: 'https://www.rch.org.au/volunteers/faq/' },
  { id: 'monash', name: 'Monash Health volunteers', where: ['vic'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Patient support roles across Monash Health hospitals in south-east Melbourne.', catch: 'Applications open in rounds; police check needed.', url: 'https://monashhealth.org/careers/volunteer/' },
  { id: 'metronorth', name: 'Metro North Health volunteers', where: ['qld'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Volunteer roles at Brisbane north-side hospitals, including Redcliffe and RBWH.', catch: 'Read the checklist first: checks, vaccinations and training.', url: 'https://metronorth.health.qld.gov.au/community/support-us/volunteer/checklist-before-volunteering' },
  { id: 'metrosouth', name: 'Metro South Health volunteers', where: ['qld'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Volunteer roles at Brisbane south-side and Logan hospitals.', catch: 'Online application form; checks needed.', url: 'https://www.metrosouth.health.qld.gov.au/about-us/get-involved/volunteers/volunteer-application-form' },
  { id: 'mater', name: 'Mater volunteers', where: ['qld'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Patient and visitor support across Mater hospitals in Queensland.', catch: 'Check current openings and age rules.', url: 'https://www.mater.org.au/home/support/volunteers' },
  { id: 'pch', name: "Perth Children's Hospital volunteers", where: ['wa'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Ward play, family support and welcome roles at PCH.', catch: 'Working With Children Check needed for ward roles in WA.', url: 'https://pch.health.wa.gov.au/Volunteering' },
  { id: 'sahealth', name: 'Volunteering with SA Health', where: ['sa'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Volunteer roles across SA public hospitals and health services, including the Women’s and Children’s.', catch: 'Each hospital recruits separately; checks needed.', url: 'https://www.sahealth.sa.gov.au/wps/wcm/connect/Public+Content/SA+Health+Internet/Careers/I+am+a/Volunteering+with+SA+Health' },

  // ── New Zealand ──────────────────────────────────────────────────────
  { id: 'stjohn-nz', name: 'Hato Hone St John youth', where: 'nz', category: 'first_aid', qualities: ['teamwork', 'insight', 'leadership'], what: 'First aid, health and leadership in youth divisions, with event duties as you progress.', catch: 'Weekly meetings in term time; check your nearest division.', url: 'https://www.stjohn.org.nz/what-we-do/youth-programmes/' },
  { id: 'hnz-vol', name: 'Health NZ hospital volunteering', where: 'nz', category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Ward, wayfinding and patient support roles at public hospitals, by district.', catch: 'Each district runs its own scheme; vetting and age rules apply.', url: 'https://www.tewhatuora.govt.nz/for-new-zealanders/volunteering/volunteer-at-a-hospital-or-health-facility' },
  { id: 'hnz-akl', name: 'Auckland City, Greenlane and Starship volunteers', where: ['nz-north'], category: 'health_volunteer', qualities: ['empathy', 'insight'], what: 'Volunteer roles at Auckland City Hospital, Greenlane and Starship Children’s Hospital.', catch: 'Vetting and orientation first; regular shifts.', url: 'https://www.tewhatuora.govt.nz/corporate-information/our-health-system/volunteer-at-a-hospital-or-health-facility/volunteering-at-auckland-central' },
  { id: 'whakapiki', name: 'Whakapiki Ake (University of Auckland)', where: 'nz', category: 'cultural', qualities: ['insight', 'cultural', 'community'], what: 'Recruitment and support for Māori secondary students interested in health careers, with wānanga and campus days.', catch: 'For Māori students. Contact the team early in senior school.', url: 'https://www.auckland.ac.nz/en/fmhs/study-with-us/vision-2020/whakapiki-ake-.html' },
  { id: 'tukahika', name: 'Tū Kahika (University of Otago)', where: 'nz', category: 'cultural', qualities: ['insight', 'cultural', 'resilience'], what: 'A foundation year for Māori students heading into health sciences, with study and pastoral support.', catch: 'For Māori students; applications close the year before.', url: 'https://www.otago.ac.nz/mhwdu/tukahika/' },
  { id: 'seek-nz', name: 'SeekVolunteer NZ', where: 'nz', category: 'community', qualities: ['community', 'empathy'], what: 'Search volunteer roles by town, including hospital, hospice, disability and aged care.', catch: 'A search, not a program. Pick something weekly you can keep up.', url: 'https://seekvolunteer.co.nz/' },
  { id: 'redcross-nz', name: 'NZ Red Cross', where: 'nz', category: 'community', qualities: ['community', 'empathy', 'cultural'], what: 'Community programmes such as refugee resettlement support, Meals on Wheels and disaster response.', catch: 'Many roles are 18+; police vetting needed.', url: 'https://www.redcross.org.nz/' },
  { id: 'slsnz', name: 'Surf Life Saving NZ clubs', where: 'nz', category: 'first_aid', qualities: ['teamwork', 'resilience', 'insight'], what: 'Surf Lifeguard Award, then summer patrols with first aid and rescue.', catch: 'Swim test and a patrol commitment each season.', url: 'https://www.surflifesaving.org.nz/' },
  { id: 'dofe-nz', name: "Duke of Ed (Award) NZ", where: 'nz', category: 'community', qualities: ['resilience', 'community', 'leadership'], what: 'Structured service, skill, physical and adventurous journey goals.', catch: 'A frame, not an experience. Your service section is what interviewers ask about.', url: 'https://dukeofed.org.nz/' },
];

export function oppsFor(region: RegionKey | '', country?: 'au' | 'nz'): Opportunity[] {
  if (!region) return OPPORTUNITIES;
  const c = country ?? (region.startsWith('nz') ? 'nz' : 'au');
  return OPPORTUNITIES.filter((o) => (Array.isArray(o.where) ? o.where.includes(region) : o.where === c));
}

/** Rules of thumb shown beside the list. Wording kept general on purpose: details differ by state and organisation. */
export const RULES: Array<{ title: string; body: string }> = [
  { title: 'Most schools don’t score your CV', body: 'In Australia and New Zealand most medical schools rank you on marks, the UCAT or GAMSAT, and the interview. Your experiences count mainly through the interview, when you talk about what you did and learnt. A few schools ask for written answers or a portfolio, so check each school in the Pathway Planner.' },
  { title: 'Depth beats a long list', body: 'One thing you kept up for a year or more, with real responsibility, gives you better interview stories than ten one-off days.' },
  { title: 'Age rules', body: 'Many hospital and crisis-line roles take adults only, or 16+ with conditions. If you’re under 18, look at St John, surf lifesaving, aged care visiting, tutoring, disability sport and part-time work.' },
  { title: 'Checks take weeks', body: 'Expect a police check, a Working With Children Check (Australia, rules differ by state) or Children’s Act safety checks (NZ), plus vaccinations for hospital roles. Start 1–3 months before you want to begin.' },
  { title: 'Shadowing is rare, and not required', body: 'Formal shadowing of doctors is hard to get in AU/NZ because of patient privacy, and schools don’t expect it. Don’t pay for “clinical placements” overseas. Talking to health workers, school work-experience weeks and caring roles count just as well.' },
  { title: 'Patient privacy', body: 'When you write or talk about experiences, never use names or details that could identify a patient, client or family.' },
];
