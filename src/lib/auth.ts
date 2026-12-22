import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { and, eq, gt } from 'drizzle-orm';
import { db } from '@/db';
import { sessions, userRoles, users } from '@/db/schema';
import { AppError, newId, sha256 } from './api-helpers';

export const SESSION_COOKIE = 'vam_session';
export const GUEST_COOKIE = 'vam_guest';
export const CLICK_COOKIE = 'vam_click_id';

const GUEST_SECRET =
  process.env.GUEST_COOKIE_SECRET || 'vam-group-guest-cookie-secret-change-in-production-2026';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  organization: string | null;
  emailVerified: boolean;
  roles: string[];
}

export interface AuthContext {
  user: AuthUser | null;
  guestSessionHash: string | null;
  rawGuestId: string | null;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

function signGuestId(guestId: string): string {
  const sig = crypto.createHmac('sha256', GUEST_SECRET).update(guestId).digest('hex');
  return `${guestId}.${sig}`;
}

export function verifySignedGuestCookie(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const idx = raw.lastIndexOf('.');
  if (idx <= 0) return null;
  const guestId = raw.slice(0, idx);
  const sig = raw.slice(idx + 1);
  const expected = crypto.createHmac('sha256', GUEST_SECRET).update(guestId).digest('hex');
  if (sig.length !== expected.length) return null;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  return guestId;
}

export function setGuestCookie(res: NextResponse, guestId: string) {
  res.cookies.set(GUEST_COOKIE, signGuestId(guestId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://') || false,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function createUserSession(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days
  await db.insert(sessions).values({
    id: newId(),
    userId,
    tokenHash,
    expiresAt,
  });
  return { token, expiresAt };
}

export function attachSessionCookie(res: NextResponse, token: string, expiresAt: Date) {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://') || false,
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie(res: NextResponse) {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (raw) {
    await db.delete(sessions).where(eq(sessions.tokenHash, sha256(raw)));
  }
  res.cookies.delete(SESSION_COOKIE);
}

export async function getAuthContext(): Promise<AuthContext> {
  const store = await cookies();
  const rawSession = store.get(SESSION_COOKIE)?.value;
  const rawGuestCookie = store.get(GUEST_COOKIE)?.value;
  const rawGuestId = verifySignedGuestCookie(rawGuestCookie);
  const guestSessionHash = rawGuestId ? sha256(rawGuestId) : null;

  let user: AuthUser | null = null;
  if (rawSession) {
    const tokenHash = sha256(rawSession);
    const rows = await db
      .select({
        userId: users.id,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        organization: users.organization,
        emailVerified: users.emailVerified,
        status: users.status,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date())))
      .limit(1);

    if (rows[0] && rows[0].status === 'active') {
      const roleRows = await db
        .select({ role: userRoles.role })
        .from(userRoles)
        .where(eq(userRoles.userId, rows[0].userId));

      user = {
        id: rows[0].userId,
        email: rows[0].email,
        fullName: rows[0].fullName,
        phone: rows[0].phone,
        organization: rows[0].organization,
        emailVerified: rows[0].emailVerified,
        roles: roleRows.map((r) => r.role),
      };
    }
  }

  return { user, guestSessionHash, rawGuestId };
}

export async function requireAuth(): Promise<AuthUser> {
  const ctx = await getAuthContext();
  if (!ctx.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Vui lòng đăng nhập để tiếp tục.');
  }
  return ctx.user;
}

export function hasAnyRole(user: AuthUser | null, allowed: string[]): boolean {
  if (!user) return false;
  if (user.roles.includes('admin')) return true;
  return user.roles.some((r) => allowed.includes(r));
}

export async function requireRole(allowed: string[]): Promise<AuthUser> {
  const user = await requireAuth();
  if (!hasAnyRole(user, allowed)) {
    throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.');
  }
  return user;
}

export function getActorScope(ctx: AuthContext): string {
  if (ctx.user) return `user:${ctx.user.id}`;
  if (ctx.guestSessionHash) return `guest:${ctx.guestSessionHash}`;
  return 'anonymous';
}
