import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { courses, entitlements, lessons } from '@/db/schema';
import { hasAnyRole, requireAuth } from '@/lib/auth';
import { handleApiError, jsonError } from '@/lib/api-helpers';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireAuth();

    const rows = await db.select().from(lessons).where(eq(lessons.id, id)).limit(1);
    const lesson = rows[0];
    if (!lesson) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy bài học.');

    const courseRows = await db.select().from(courses).where(eq(courses.id, lesson.courseId)).limit(1);
    const course = courseRows[0];

    const isAdmin = hasAnyRole(user, ['admin', 'operations']);
    const isAssignedInstructor = course?.instructorUserId === user.id;

    let hasActiveEntitlement = false;
    if (!isAdmin && !isAssignedInstructor) {
      const entRows = await db
        .select()
        .from(entitlements)
        .where(
          and(
            eq(entitlements.userId, user.id),
            eq(entitlements.courseId, lesson.courseId),
            eq(entitlements.status, 'active')
          )
        )
        .limit(1);

      const ent = entRows[0];
      if (ent && (!ent.validTo || ent.validTo.getTime() > Date.now())) {
        hasActiveEntitlement = true;
      }
    }

    if (!isAdmin && !isAssignedInstructor && !hasActiveEntitlement) {
      return jsonError(403, 'ENTITLEMENT_REQUIRED', 'Bạn chưa được cấp quyền truy cập bài học này.');
    }

    return NextResponse.json({
      lesson: {
        id: lesson.id,
        courseId: lesson.courseId,
        slug: lesson.slug,
        title: lesson.title,
        summary: lesson.summary,
        content: lesson.content,
        durationMinutes: lesson.durationMinutes,
      },
      playback_url: lesson.mediaUrl || null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
