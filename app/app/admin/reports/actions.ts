'use server';
// Admin-only: close the open reports on one item as fixed or dismissed.
import { revalidatePath } from 'next/cache';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { questionReports } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { isAdminEmail } from '@/lib/reports/reasons';

export async function resolveItem(form: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isAdminEmail(user.email)) throw new Error('Not allowed');

  const itemType = String(form.get('itemType')) as 'ucat' | 'mmi' | 'casper';
  const itemId = String(form.get('itemId'));
  const status = String(form.get('status'));
  const note = String(form.get('note') ?? '').trim().slice(0, 500) || null;
  if (!['fixed', 'dismissed', 'open'].includes(status) || !itemId) throw new Error('Bad request');

  await db.update(questionReports)
    .set(status === 'open'
      ? { status: 'open', resolvedAt: null }
      : { status: status as 'fixed' | 'dismissed', resolvedAt: new Date(), adminNote: note })
    .where(and(
      eq(questionReports.itemType, itemType),
      eq(questionReports.itemId, itemId),
      eq(questionReports.status, status === 'open' ? (String(form.get('from')) as 'fixed' | 'dismissed') : 'open'),
    ));
  revalidatePath('/app/admin/reports');
}
