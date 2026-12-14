import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SchoolsByCountry from '@/components/seo/SchoolsByCountry';
import { COUNTRY_PAGES, findCountryPage } from '@/lib/site/countries';
import { pageMeta } from '@/lib/site/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return COUNTRY_PAGES.map((c) => ({ country: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const c = findCountryPage((await params).country);
  if (!c) return {};
  return pageMeta({ title: c.title, description: c.description, path: `/medical-schools/${c.slug}` });
}

export default async function CountryPage({ params }: { params: Promise<{ country: string }> }) {
  const c = findCountryPage((await params).country);
  if (!c) notFound();
  return <SchoolsByCountry c={c} course="medicine" />;
}
