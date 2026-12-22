import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { outbox, passwordResets, users } from '@/db/schema';
import { handleApiError, newId, sha256 } from '@/lib/api-helpers';

const schema = z.object({
  email: z.string().email('Email không hợp lệ'),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.trim().toLowerCase();

    const rows = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (rows[0]) {
      const token = crypto.randomBytes(24).toString('hex');
      await db.insert(passwordResets).values({
        id: newId(),
        userId: rows[0].id,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + 1000 * 60 * 30),
      });
      await db.insert(outbox).values({
        id: newId(),
        eventType: 'auth.password_reset_requested',
        payloadJson: { user_id: rows[0].id },
        status: 'pending',
      });
    }

    // Never leak whether email exists in database
    return NextResponse.json({
      message: 'Nếu email tồn tại trong hệ thống, hướng dẫn khôi phục sẽ được gửi tới hộp thư của bạn.',
    });
  } catch (err) {
    return handleApiError(err);
  }
}
