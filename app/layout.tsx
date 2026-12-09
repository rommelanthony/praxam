import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import PraxamMark from '@/components/PraxamMark';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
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
