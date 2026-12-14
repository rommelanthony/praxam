import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import PraxamMark from '@/components/PraxamMark';
import { DEFAULT_DESCRIPTION, SITE_URL } from '@/lib/site/seo';

// Self-hosted (app/fonts) so builds don't fetch Google Fonts, which failed
// intermittently on Vercel. See app/fonts/LICENSE.md.
const sans = localFont({
  src: './fonts/plex-sans-latin-wght.woff2',
  weight: '100 700',
  variable: '--font-sans',
  display: 'swap',
});

const display = localFont({
  src: './fonts/newsreader-latin-opsz.woff2',
  weight: '200 800',
  variable: '--font-display',
  display: 'swap',
});

const mono = localFont({
  src: [
    { path: './fonts/plex-mono-latin-400.woff2', weight: '400' },
    { path: './fonts/plex-mono-latin-500.woff2', weight: '500' },
    { path: './fonts/plex-mono-latin-600.woff2', weight: '600' },
  ],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'PracXAM — Medicine and dentistry entry prep: UCAT, MMI, Casper', template: '%s | PracXAM' },
  description: DEFAULT_DESCRIPTION,
  applicationName: 'PracXAM',
  openGraph: { siteName: 'PracXAM', type: 'website', locale: 'en_GB' },
  twitter: { card: 'summary_large_image' },
  // Set NEXT_PUBLIC_GSC_VERIFICATION in Vercel to verify Google Search Console by meta tag.
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body className="font-sans">
        <PraxamMark />
        {children}
      </body>
    </html>
  );
}
