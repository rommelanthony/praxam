// DELETE /api/account: the signed-in user deletes their own account (UK GDPR
// right to erasure; also NZ/AU privacy law). Removes their recordings from
// storage, then deletes the auth user. Every user table references auth.users
// or profiles with ON DELETE CASCADE, so their rows go with it.
import { NextRequest, NextResponse } from 'next/server';
import { createClient as createAdmin } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type Bucket = ReturnType<ReturnType<typeof createAdmin>['storage']['from']>;

/** Every file path under `prefix`, walking one folder level at a time. */
async function listAll(bucket: Bucket, prefix: string, depth = 0): Promise<string[]> {
  if (depth > 3) return [];
  const out: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await bucket.list(prefix, { limit: 1000, offset });
    if (error || !data?.length) break;
    for (const f of data) {
      const p = `${prefix}/${f.name}`;
      // Folders come back with no id.
      if (f.id) out.push(p);
      else out.push(...(await listAll(bucket, p, depth + 1)));
    }
    if (data.length < 1000) break;
  }
  return out;
}

export async function DELETE(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: { confirm?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    /* fall through */
  }
  if (body.confirm !== 'DELETE') return NextResponse.json({ error: 'Type DELETE to confirm.' }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: 'not_configured' }, { status: 500 });
  const admin = createAdmin(url, serviceKey, { auth: { persistSession: false } });

  // Recordings first: once the user is gone we can't tie files back to them.
  const bucket = admin.storage.from('mmi-recordings');
  const files = await listAll(bucket, user.id);
  for (let i = 0; i < files.length; i += 100) {
    const { error } = await bucket.remove(files.slice(i, i + 100));
    if (error) return NextResponse.json({ error: 'Could not delete your recordings. Nothing else was deleted; try again.' }, { status: 500 });
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: 'Could not delete your account. Try again or email hello@pracxam.com.' }, { status: 500 });

  await supabase.auth.signOut().catch(() => {});
  return NextResponse.json({ deleted: true, files: files.length });
}
