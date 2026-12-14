// Terms of use. Consumer-law carve-outs cover the UK (Consumer Rights Act 2015),
// NZ (Consumer Guarantees Act 1993) and Australia (Australian Consumer Law).
// Pass details mirror lib/site/pricing.ts and the /pricing page.
import Link from 'next/link';
import { pageMeta } from '@/lib/site/seo';
import LegalPage from '@/components/legal/LegalPage';

export const metadata = pageMeta({
  title: 'Terms of use | PracXAM',
  description:
    'The terms for using PracXAM, including passes, refunds and fair use.',
  path: '/terms',
});

const mail = <a href="mailto:hello@pracxam.com">hello@pracxam.com</a>;

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updated="13 December 2026"
      intro={
        <p>
          These terms apply when you use pracxam.com, run by PracXAM Ltd. By creating an account you agree to them. Please
          also read our <Link href="/privacy" className="underline underline-offset-4">privacy policy</Link>.
        </p>
      }
      sections={[
        {
          h: 'What PracXAM is',
          body: (
            <p>
              PracXAM is independent practice and planning for medical and dental school entry: UCAT, interviews and related skills.
              We are not affiliated with the UCAT Consortium, Acuity Insights (Casper), UCAS or any university. Practice
              scores, bands and feedback are estimates to help you improve. They do not predict or guarantee any official
              result, offer or place. Always check entry requirements and dates with each university and test provider.
            </p>
          ),
        },
        {
          h: 'Your account',
          body: (
            <ul>
              <li>Keep your sign-in details to yourself. One account is for one person.</li>
              <li>If you are under 16, ask a parent or guardian before you sign up.</li>
              <li>Choose a username that is not offensive and does not pretend to be someone else. We may change one that is.</li>
            </ul>
          ),
        },
        {
          h: 'Fair use',
          body: (
            <ul>
              <li>Do not copy, scrape, share or resell our questions, answer guides or feedback.</li>
              <li>Do not try to break, overload or get around limits on the site, including AI feedback limits.</li>
              <li>We may suspend an account that breaks these rules. We will tell you why, unless the law stops us.</li>
            </ul>
          ),
        },
        {
          h: 'Passes and payment',
          body: (
            <>
              <p>
                The free plan costs nothing. Paid passes are one-off payments that last until the date shown when you buy
                and never renew automatically. Prices are shown in your currency and include any GST or VAT.
              </p>
              <p>
                If you change your mind within 14 days of buying a pass, email {mail} for a full refund. This does not
                affect your rights under the UK Consumer Rights Act 2015, the New Zealand Consumer Guarantees Act 1993 or the
                Australian Consumer Law, which nothing in these terms limits.
              </p>
            </>
          ),
        },
        {
          h: 'Your content',
          body: (
            <p>
              Recordings, answers, plans and journal entries you add stay yours. You let us store and process them only to
              run the site for you, as our privacy policy describes.
            </p>
          ),
        },
        {
          h: 'Our responsibility',
          body: (
            <p>
              We work hard to keep questions, answers and admissions information accurate, but mistakes happen and
              universities change their rules. To the extent the law allows, we are not responsible for decisions you make
              based on the site. Nothing here limits liability that cannot be limited by law.
            </p>
          ),
        },
        {
          h: 'Changes and contact',
          body: (
            <p>
              We may update these terms. If a change matters, we will update the date above and tell signed-in users. You
              can stop using PracXAM at any time and delete your account on your account page. Contact: {mail}.
            </p>
          ),
        },
      ]}
    />
  );
}
