// Unguessable, stateless token for a user's Pathway Planner calendar feed:
// "<userId>.<HMAC>". Signed with a server secret so no extra table is needed.
// Server-only: never import from client code.
import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

function secret(): string {
  const s = process.env.CALENDAR_FEED_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s) throw new Error('No secret for calendar feed tokens.');
  return s;
}

function sign(userId: string): string {
  return createHmac('sha256', secret()).update(`pathway-calendar:${userId}`).digest('base64url').slice(0, 32);
}

export function calendarToken(userId: string): string {
  return `${userId}.${sign(userId)}`;
}

/** Returns the user id if the token is valid, else null. */
export function verifyCalendarToken(token: string): string | null {
  const [userId, mac] = token.split('.');
  if (!userId || !mac || !/^[0-9a-f-]{36}$/i.test(userId)) return null;
  const want = Buffer.from(sign(userId));
  const got = Buffer.from(mac);
  return want.length === got.length && timingSafeEqual(want, got) ? userId : null;
}
