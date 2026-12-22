import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { courses, enrollments } from '@/db/schema';
import { requireAuth } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const schema = z.object({
  course_id: z.string().min(1),
  note: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = schema.parse(await req.json());

    const cRows = await db
      .select()
      .from(courses)
      .where(and(eq(courses.id, body.course_id), eq(courses.status, 'published')))
      .limit(1);
    if (!cRows[0]) return jsonError(404, 'COURSE_NOT_FOUND', 'Không tìm thấy khóa học.');

    const existing = await db
      .select()
      .from(enrollments)
      .where(and(eq(enrollments.userId, user.id), eq(enrollments.courseId, body.course_id)))
      .limit(1);

    if (existing[0]) {
      return NextResponse.json({ id: existing[0].id, status: existing[0].status, entitlement_granted: false });
    }

    const id = newId();
    // Enrollment does NOT automatically grant entitlement
    await db.insert(enrollments).values({
      id,
      userId: user.id,
      courseId: body.course_id,
      status: 'requested',
      note: body.note || null,
    });

    return NextResponse.json({ id, status: 'requested', entitlement_granted: false }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
