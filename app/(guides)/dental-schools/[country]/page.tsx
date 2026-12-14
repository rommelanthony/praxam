import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SchoolsByCountry from '@/components/seo/SchoolsByCountry';
import { DENTAL_COUNTRY_PAGES, findDentalCountryPage } from '@/lib/site/countries';
import { pageMeta } from '@/lib/site/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return DENTAL_COUNTRY_PAGES.map((c) => ({ country: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const c = findDentalCountryPage((await params).country);
  if (!c) return {};
  return pageMeta({ title: c.title, description: c.description, path: `/dental-schools/${c.slug}` });
}

export default async function DentalCountryPage({ params }: { params: Promise<{ country: string }> }) {
  const c = findDentalCountryPage((await params).country);
  if (!c) notFound();
  return <SchoolsByCountry c={c} course="dentistry" />;
}
