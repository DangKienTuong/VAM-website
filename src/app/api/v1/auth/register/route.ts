import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { userRoles, users } from '@/db/schema';
import { attachSessionCookie, createUserSession, hashPassword } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const registerSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu cần tối thiểu 6 ký tự'),
  fullName: z.string().min(2, 'Vui lòng nhập họ tên').max(150),
  phone: z.string().max(40).optional(),
  organization: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  try {
    const body = registerSchema.parse(await req.json());
    const email = body.email.trim().toLowerCase();

    const exists = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (exists[0]) {
      return jsonError(409, 'EMAIL_EXISTS', 'Email này đã được đăng ký tài khoản.');
    }

    const userId = newId();
    const passwordHash = await hashPassword(body.password);

    await db.transaction(async (tx) => {
      await tx.insert(users).values({
        id: userId,
        email,
        passwordHash,
        fullName: body.fullName.trim(),
        phone: body.phone?.trim() || null,
        organization: body.organization?.trim() || null,
        emailVerified: false,
      });
      // Never auto-grant privileged or professional roles on signup
      await tx.insert(userRoles).values({
        id: newId(),
        userId,
        role: 'member',
        grantedBy: 'self_signup',
      });
    });

    const { token, expiresAt } = await createUserSession(userId);
    const res = NextResponse.json(
      {
        user: {
          id: userId,
          email,
          fullName: body.fullName.trim(),
          roles: ['member'],
        },
      },
      { status: 201 }
    );
    attachSessionCookie(res, token, expiresAt);
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
