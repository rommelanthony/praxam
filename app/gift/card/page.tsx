// Printable gift card for gift buyers (usually parents). Linked from /gift/success.
// Same access model as that page: whoever holds the Stripe session id can see the code.
// ?sample=1 shows a sample card with a dummy code, for marketing and previews.
import { eq } from 'drizzle-orm';
import Link from 'next/link';
import { db, schema } from '@/db';
import { PASSES, lastsFor } from '@/lib/site/pricing';
import { NOINDEX } from '@/lib/site/seo';
import { cardThemeFor, type CardTheme } from '@/lib/billing/cardtheme';
import GiftCard from './GiftCard';

export const metadata = { title: { absolute: 'Print your gift card — PracXAM' }, ...NOINDEX };
export const dynamic = 'force-dynamic';

export default async function GiftCardPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; sample?: string; theme?: string }>;
}) {
  const { session_id, sample, theme: themeParam } = await searchParams;
  const theme: CardTheme = themeParam === 'christmas' || themeParam === 'plain' ? themeParam : cardThemeFor();

  let gift: schema.Gift | null = null;
  if (session_id?.startsWith('cs_')) {
    try {
      const [row] = await db.select().from(schema.gifts).where(eq(schema.gifts.stripeSessionId, session_id)).limit(1);
      gift = row ?? null;
    } catch (e) {
      console.error('[billing] gift card page', e);
    }
  }

  const isSample = !gift && sample === '1';
  const passId = gift?.pass ?? 'all';
  const pass = PASSES.find((p) => p.id === passId);

  if ((!gift && !isSample) || !pass || gift?.status === 'refunded') {
    return (
      <main className="container-px py-20 max-w-xl">
        <p className="section-eyebrow">Gift card</p>
        <h1 className="text-[2rem] font-bold tracking-tight text-navy mb-3">We couldn&apos;t find that gift.</h1>
        <p className="text-ink-soft text-lg mb-6">
          Open the card from the page you saw after paying. If you&apos;ve lost it, email{' '}
          <a href="mailto:hello@pracxam.com" className="underline underline-offset-4">hello@pracxam.com</a> with your receipt and we&apos;ll send the code.
        </p>
        <Link href="/" className="text-navy font-semibold underline underline-offset-4">Back to PracXAM</Link>
      </main>
    );
  }

  return (
    <GiftCard
      theme={theme}
      code={gift?.code ?? 'PRAC-XAMS-ANTA'}
      sample={isSample}
      recipient={gift?.recipientName ?? (isSample ? 'Sam' : '')}
      passName={pass.name}
      blurb={pass.blurb}
      lasts={lastsFor(pass, gift?.currency ?? 'NZD')}
      backHref={session_id ? `/gift/success?session_id=${encodeURIComponent(session_id)}` : '/pricing'}
    />
  );
}
