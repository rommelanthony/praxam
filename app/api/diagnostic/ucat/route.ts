// Free UCAT diagnostic. No account needed.
//   GET  → { token, sections }  questions without keys, in a signed token
//   POST { token, answers } → { result, review }  review only when signed in
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { buildDiagnostic, gradeDiagnostic, verifyToken, type DiagAnswer } from '@/lib/diagnostic/ucat-server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await buildDiagnostic());
  } catch (e) {
    console.error('[diagnostic/ucat] build failed', e);
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { token?: unknown; answers?: unknown };
  const ids = verifyToken(body.token);
  if (!ids) return NextResponse.json({ error: 'expired' }, { status: 400 });
  const answers = Array.isArray(body.answers) ? (body.answers.slice(0, 80) as DiagAnswer[]) : [];

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { result, review } = await gradeDiagnostic(ids, answers, !!user);
  return NextResponse.json({ result, review, signedIn: !!user });
}
