// Privacy policy. Written to cover UK GDPR + Data Protection Act 2018, the NZ
// Privacy Act 2020 and the Australian Privacy Act 1988 (APPs). Keep the
// processor list in step with the code (lib/mmi/feedback.ts, lib/mmi/transcribe.ts,
// app/api/cron/mmi-retention) and with Stripe once billing ships.
import LegalPage from '@/components/legal/LegalPage';
import { pageMeta } from '@/lib/site/seo';

export const metadata = pageMeta({
  title: 'Privacy policy | PracXAM',
  description:
    'What PracXAM collects, why, who processes it, and your rights in the UK, New Zealand and Australia.',
  path: '/privacy',
});

const mail = <a href="mailto:hello@pracxam.com">hello@pracxam.com</a>;

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="13 December 2026"
      intro={
        <p>
          PracXAM Ltd (&ldquo;PracXAM&rdquo;, &ldquo;we&rdquo;) runs pracxam.com, a medicine and dentistry entry prep site for students in
          the UK, Australia and New Zealand. We are the controller of the personal information described here. We collect
          only what we need to run the site, we never sell it, and we do not show ads. Questions or requests: {mail}.
        </p>
      }
      sections={[
        {
          h: 'What we collect',
          body: (
            <ul>
              <li><strong>Account:</strong> your email address, sign-in details and username.</li>
              <li><strong>Profile:</strong> where you are applying (UK or Australia/NZ), your UCAT test date and your final school year, if you give them.</li>
              <li><strong>Practice:</strong> the questions you answer, your answers, timings, scores, XP and streaks.</li>
              <li><strong>Interview practice:</strong> audio or video you record for MMI or Casper-style practice, the transcripts made from them, typed answers, and the feedback we generate.</li>
              <li><strong>Planning:</strong> your Pathway Planner plan and experiences journal, if you save them to your account. Signed out, these stay in your own browser.</li>
              <li><strong>Personal statement feedback:</strong> the text you paste is sent for feedback and then discarded. We do not store it.</li>
              <li><strong>Technical:</strong> basic server logs (such as IP address and browser) kept by our hosting provider for security.</li>
            </ul>
          ),
        },
        {
          h: 'Why we use it',
          body: (
            <>
              <p>Under UK GDPR we rely on these lawful bases:</p>
              <ul>
                <li><strong>Contract:</strong> to create your account, run practice, mocks and feedback, and save your progress.</li>
                <li><strong>Legitimate interests:</strong> to keep the site secure, fix problems and improve questions (for example, spotting questions most students get wrong).</li>
                <li><strong>Consent:</strong> to use your microphone or camera. Your browser asks first, and you can practise by typing instead.</li>
              </ul>
              <p>We do not use your information for advertising or for automated decisions that affect you legally or similarly.</p>
            </>
          ),
        },
        {
          h: 'Who processes it for us',
          body: (
            <>
              <ul>
                <li><strong>Supabase:</strong> database, sign-in and storage of recordings.</li>
                <li><strong>Vercel:</strong> hosting.</li>
                <li><strong>Anthropic and OpenAI:</strong> to transcribe recordings and write feedback on interview answers and personal statements. Under their business terms they do not use this data to train their models.</li>
              </ul>
              <p>
                Some of these providers store or process data outside the UK, New Zealand and Australia, including in the
                United States. Where they do, we rely on their data processing agreements and the safeguards they include,
                such as the UK International Data Transfer Addendum and Standard Contractual Clauses.
              </p>
            </>
          ),
        },
        {
          h: 'How long we keep it',
          body: (
            <ul>
              <li>Interview recordings are deleted automatically 30 days after you make them. Transcripts and feedback stay with your attempt so you can review it.</li>
              <li>Everything else is kept while you have an account. You can delete your account at any time on your account page: your data and recordings are deleted straight away. Server logs and backups roll off within 30 days. We keep only what the law requires, such as payment records.</li>
            </ul>
          ),
        },
        {
          h: 'Your rights',
          body: (
            <>
              <p>
                You can delete your account yourself on your account page. You can also ask to see, correct, export or delete your information, and you can object to or ask us to limit how
                we use it. Email {mail} from the address on your account and we will reply within one month.
              </p>
              <p>
                If you are unhappy with how we handle your information, please tell us first. You can also complain to the
                UK Information Commissioner&apos;s Office (ico.org.uk), the New Zealand Privacy Commissioner
                (privacy.org.nz) or the Office of the Australian Information Commissioner (oaic.gov.au).
              </p>
            </>
          ),
        },
        {
          h: 'Students under 18',
          body: (
            <p>
              Most PracXAM users are in their last years of school. We design the site with that in mind: no ads, no
              selling data, no public profiles beyond the username you choose for the leaderboard, and privacy-protective
              settings by default. If you are under 16, please ask a parent or guardian before you sign up.
            </p>
          ),
        },
        {
          h: 'Cookies and browser storage',
          body: (
            <p>
              We use only the cookies needed to keep you signed in. Your browser&apos;s local storage keeps your plans,
              trainer settings and progress when you are signed out. We use no advertising or tracking cookies, so there is
              no cookie banner.
            </p>
          ),
        },
        {
          h: 'Changes',
          body: <p>If we change this policy in a way that matters, we will update the date above and tell signed-in users on the site.</p>,
        },
      ]}
    />
  );
}
