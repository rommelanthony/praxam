// POST { section, items }: save a section's answers and move on.
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { submitSection, type SubmitItem } from '@/lib/mock/server';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'not_authenticated' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const items: SubmitItem[] = Array.isArray(body?.items) ? body.items : [];
  const res = await submitSection(user.id, id, Number(body?.section), items);
  if ('error' in res) return NextResponse.json(res, { status: res.error === 'not_found' ? 404 : 409 });
  return NextResponse.json({ mock: res });
}
