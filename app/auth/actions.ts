'use server';
// Server actions for sign-up, sign-in, and sign-out.
// Forms post directly to these instead of an API route.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { safeNext } from '@/lib/auth/next';

export type AuthState = { error?: string; message?: string } | undefined;

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const next = safeNext(formData.get('next'));

  if (!email || !password) return { error: 'Email and password are required.' };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  revalidatePath('/', 'layout');
  redirect(next);
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const rawNext = formData.get('next');
  const next = rawNext ? safeNext(rawNext) : null;

  if (!email || !password) return { error: 'Email and password are required.' };
  if (password.length < 8) return { error: 'Password must be at least 8 characters.' };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ''}`,
    },
  });
  if (error) return { error: error.message };

  // Email confirmation on and a return page asked for: tell them to check email;
  // the link brings them back to `next` (e.g. their Pathway Planner plan).
  if (!data.session && next) {
    return { message: 'Check your email and tap the confirmation link. It brings you straight back, and your plan is kept in this browser until then.' };
  }

  // Supabase by default sends a confirmation email. If "confirm email" is OFF
  // in the Supabase dashboard, signUp is enough — we still redirect to /app.
  revalidatePath('/', 'layout');
  redirect(next ?? '/app?welcome=1');
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/');
}
