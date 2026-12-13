// Only allow same-site relative paths as post-auth redirects (no //host or /\host).
export function safeNext(raw: unknown, fallback = '/app'): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (!s.startsWith('/') || s.startsWith('//') || s.startsWith('/\\') || s.length > 300) return fallback;
  return s;
}
