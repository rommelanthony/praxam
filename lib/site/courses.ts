import type { Course, Program } from '@/lib/guide/types';

// Courses PracXAM covers. Tracks (lib/site/tracks.ts) are tests; courses are the
// degrees students aim for. The Pathway Planner, SEO pages and interview
// stations are filtered by course.
export type CourseInfo = {
  id: Course;
  label: string;
  /** Short plural noun for "Every ___ we cover". */
  schools: string;
  /** Who you become. */
  role: string;
  blurb: string;
};

export const COURSES: CourseInfo[] = [
  {
    id: 'medicine',
    label: 'Medicine',
    schools: 'medical schools',
    role: 'doctor',
    blurb: 'Undergraduate, provisional and graduate-entry medicine.',
  },
  {
    id: 'dentistry',
    label: 'Dentistry',
    schools: 'dental schools',
    role: 'dentist',
    blurb: 'Dental surgery and dental science degrees, including pathways into a dental master\'s or DMD.',
  },
  {
    id: 'oral-health',
    label: 'Oral health',
    schools: 'oral health courses',
    role: 'oral health therapist',
    blurb: 'Oral health and dental therapy degrees that use the UCAT or an interview.',
  },
];

export function courseOf(p: Pick<Program, 'course'>): Course {
  return p.course ?? 'medicine';
}

export function courseInfo(id: Course): CourseInfo {
  return COURSES.find((c) => c.id === id) ?? COURSES[0];
}

/** "medicine", "dentistry" or "medicine and dentistry", for programs at one school. */
export function courseWords(programs: Pick<Program, 'course'>[]): string {
  const set = [...new Set(programs.map(courseOf))];
  const words = set.map((c) => courseInfo(c).label.toLowerCase());
  return words.length <= 1 ? (words[0] ?? 'medicine') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}
