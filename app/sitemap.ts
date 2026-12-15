import type { MetadataRoute } from 'next';
import { SCHOOLS } from '@/lib/guide/schools';
import { LAST_REVIEWED } from '@/lib/guide/shared';
import { TEMPLATES } from '@/lib/guide/templates';
import { COUNTRY_PAGES, DENTAL_COUNTRY_PAGES } from '@/lib/site/countries';
import { LAST_CHECKED, SUBTESTS } from '@/lib/site/exams';
import { abs } from '@/lib/site/seo';

type Entry = MetadataRoute.Sitemap[number];

export default function sitemap(): MetadataRoute.Sitemap {
  const e = (path: string, lastModified: string, priority: number, changeFrequency: Entry['changeFrequency'] = 'monthly'): Entry => ({
    url: abs(path),
    lastModified: new Date(lastModified),
    changeFrequency,
    priority,
  });
  return [
    e('/', LAST_CHECKED, 1, 'weekly'),
    e('/ucat', LAST_CHECKED, 0.9),
    ...SUBTESTS.map((s) => e(`/ucat/${s.slug}`, LAST_CHECKED, 0.8)),
    e('/mmi', LAST_CHECKED, 0.9),
    e('/casper', LAST_CHECKED, 0.8),
    e('/diagnostic', '2026-12-16', 0.8),
    e('/diagnostic/ucat', '2026-12-16', 0.9, 'weekly'),
    e('/diagnostic/interview', '2026-12-16', 0.9, 'weekly'),
    e('/pathway', LAST_REVIEWED, 0.9, 'weekly'),
    ...COUNTRY_PAGES.map((c) => e(`/medical-schools/${c.slug}`, LAST_REVIEWED, 0.8)),
    ...DENTAL_COUNTRY_PAGES.map((c) => e(`/dental-schools/${c.slug}`, LAST_REVIEWED, 0.8)),
    ...SCHOOLS.map((s) => {
      const latest = s.programs.map((p) => p.lastChecked).sort().pop() ?? LAST_REVIEWED;
      return e(`/pathway/${s.id}`, latest, 0.7);
    }),
    e('/pathway/experiences', LAST_REVIEWED, 0.6),
    e('/pathway/statement', LAST_REVIEWED, 0.6),
    e('/pathway/templates', LAST_REVIEWED, 0.5),
    ...TEMPLATES.map((t) => e(`/pathway/templates/${t.id}`, LAST_REVIEWED, 0.4)),
    e('/parents', LAST_REVIEWED, 0.8),
    e('/pricing', LAST_CHECKED, 0.6),
    e('/privacy', '2026-12-13', 0.1, 'yearly'),
    e('/terms', '2026-12-13', 0.1, 'yearly'),
  ];
}
