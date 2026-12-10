import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import PraxamMark from '@/components/PraxamMark';

// Self-hosted (app/fonts) so builds don't fetch Google Fonts, which failed
// intermittently on Vercel. Same families, weights and CSS variables as before.
const inter = localFont({
  src: './fonts/inter-latin-wght.woff2',
  weight: '100 900',
  variable: '--font-inter',
  display: 'swap',
});

const jetbrains = localFont({
  src: './fonts/jetbrains-mono-latin-wght.woff2',
  weight: '100 800',
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PracXAM — Practice Smart. Crush Exams.',
  description: 'The UCAT prep platform built for how you actually study. 3,600+ practice questions across all four UCAT subtests, worked explanations, and progress tracking.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'PracXAM — Practice Smart. Crush Exams.',
    description: 'UCAT prep across all four subtests, with worked explanations and passage-based practice.',
    type: 'website',
    siteName: 'PracXAM',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="font-sans">
        <PraxamMark />
        {children}
      </body>
    </html>
  );
}
