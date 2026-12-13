import SkillTrainer from '@/components/skills/SkillTrainer';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/practice';
import { planFor } from '@/lib/billing/access';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Quantitative skills trainer — PracXAM' };

export default async function QuantTrainerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const pro = user ? planFor(await getOrCreateProfile(user.id, user.email!), 'ucat') === 'pro' : false;
  return <SkillTrainer kind="quant" pro={pro} />;
}
