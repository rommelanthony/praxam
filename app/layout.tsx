import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import PraxamMark from '@/components/PraxamMark';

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

const description =
  'Medicine entry prep for the UK, Australia and New Zealand: UCAT practice and full mocks, MMI interview training, Casper-style scenarios and skills trainers, with progress you can actually see.';

export const metadata: Metadata = {
  title: 'PracXAM — Medicine entry prep: UCAT, MMI, Casper',
  description,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'PracXAM — Medicine entry prep',
    description,
    type: 'website',
    siteName: 'PracXAM',
  },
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
