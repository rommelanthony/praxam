import type { Metadata } from 'next';
import { UCAT_BANK_SIZE } from './stats';

// One canonical origin for every public page. The apex domain and
// praxam.vercel.app also serve the site, so canonicals always point here.
export const SITE_URL = 'https://www.pracxam.com';
export const SITE_NAME = 'PracXAM';

export const DEFAULT_DESCRIPTION =
  `Medicine and dentistry entry prep for Australia, NZ and the UK: build UCAT skills with ${UCAT_BANK_SIZE} realistic questions and full mocks, prepare for MMI and Casper-style interviews with feedback, and plan every application free.`;

// A page-level openGraph object replaces the inherited file-based image, so name it.
const OG_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: 'PracXAM: medicine and dentistry entry prep for UCAT, MMI and Casper' };

/** Metadata for a public page: absolute title, description, canonical, OG and Twitter. */
export function pageMeta({
  title,
  description,
  path,
  noindex,
}: {
  title: string;
  description: string;
  /** Path from the site root, e.g. "/ucat". */
  path: string;
  noindex?: boolean;
}): Metadata {
  if (!title.includes(SITE_NAME)) title = `${title} | ${SITE_NAME}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_GB',
      images: [OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export const NOINDEX: Metadata = { robots: { index: false, follow: false } };

export function abs(path: string): string {
  return `${SITE_URL}${path === '/' ? '' : path}`;
}

/** BreadcrumbList JSON-LD from [label, path] pairs. */
export function breadcrumbLd(items: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: abs(path),
    })),
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
