import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { courses, entitlements } from '@/db/schema';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    const user = await requireAuth();
    const rows = await db
      .select({
        id: entitlements.id,
        courseId: entitlements.courseId,
        courseSlug: courses.slug,
        courseTitle: courses.title,
        status: entitlements.status,
        validFrom: entitlements.validFrom,
        validTo: entitlements.validTo,
        source: entitlements.source,
      })
      .from(entitlements)
      .innerJoin(courses, eq(entitlements.courseId, courses.id))
      .where(eq(entitlements.userId, user.id));

    return NextResponse.json({ items: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
