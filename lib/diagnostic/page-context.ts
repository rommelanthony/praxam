// Shared server context for the diagnostic pages: who is signed in, whether
// they already hold the relevant pass, and whether checkout and the founding
// offer are open.
import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import { hasAccess } from '@/lib/billing/access';
import { billingLive } from '@/lib/billing/stripe';
import { foundingSold } from '@/lib/billing/fulfil';
import { foundingOpen } from '@/lib/billing/passes';

export type DiagContext = { signedIn: boolean; hasPass: boolean; live: boolean; founding: boolean };

export async function diagContext(area: 'ucat' | 'interview'): Promise<DiagContext> {
  let signedIn = false;
  let hasPass = false;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      signedIn = true;
      hasPass = hasAccess(await getOrCreateProfile(user.id, user.email!), area);
    }
  } catch {
    // Signed-out view if auth or the DB is unavailable.
  }
  let founding = foundingOpen(new Date(), 0);
  try {
    founding = foundingOpen(new Date(), await foundingSold());
  } catch {
    // Fall back to the date alone.
  }
  return { signedIn, hasPass, live: billingLive(), founding };
}
