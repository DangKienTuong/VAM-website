import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { userRoles, users } from '@/db/schema';
import { attachSessionCookie, createUserSession, verifyPassword } from '@/lib/auth';
import { handleApiError, jsonError } from '@/lib/api-helpers';

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

export async function POST(req: Request) {
  try {
    const body = loginSchema.parse(await req.json());
    const email = body.email.trim().toLowerCase();
    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    if (!user || user.status !== 'active') {
      return jsonError(401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu chưa chính xác.');
    }
    const ok = await verifyPassword(body.password, user.passwordHash);
    if (!ok) {
      return jsonError(401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu chưa chính xác.');
    }

    const roleRows = await db.select({ role: userRoles.role }).from(userRoles).where(eq(userRoles.userId, user.id));
    const { token, expiresAt } = await createUserSession(user.id);

    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        organization: user.organization,
        roles: roleRows.map((r) => r.role),
      },
    });
    attachSessionCookie(res, token, expiresAt);
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
