import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/api-helpers';

const updateSchema = z.object({
  fullName: z.string().min(2).max(150).optional(),
  phone: z.string().max(40).nullable().optional(),
  organization: z.string().max(200).nullable().optional(),
});

export async function GET() {
  try {
    const user = await requireAuth();
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireAuth();
    const body = updateSchema.parse(await req.json());

    // Only allowlisted profile fields; never allow role changes here
    await db
      .update(users)
      .set({
        fullName: body.fullName !== undefined ? body.fullName.trim() : user.fullName,
        phone: body.phone !== undefined ? body.phone : user.phone,
        organization: body.organization !== undefined ? body.organization : user.organization,
      })
      .where(eq(users.id, user.id));

    return NextResponse.json({
      user: {
        ...user,
        fullName: body.fullName !== undefined ? body.fullName.trim() : user.fullName,
        phone: body.phone !== undefined ? body.phone : user.phone,
        organization: body.organization !== undefined ? body.organization : user.organization,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
