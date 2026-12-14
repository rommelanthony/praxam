import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site/seo';

export default function robots(): MetadataRoute.Robots {
  // Only the production deployment should be indexed; previews get a blanket disallow.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/app/', '/api/', '/auth/', '/dev/', '/pathway/summary'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
