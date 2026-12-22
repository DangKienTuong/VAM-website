import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { courses, lessons } from '@/db/schema';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    const courseRows = await db
      .select()
      .from(courses)
      .where(eq(courses.status, 'published'))
      .orderBy(desc(courses.createdAt));

    const lessonRows = await db.select().from(lessons);
    const items = courseRows.map((c) => ({
      ...c,
      lessons: lessonRows
        .filter((l) => l.courseId === c.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((l) => ({ id: l.id, slug: l.slug, title: l.title, durationMinutes: l.durationMinutes, sortOrder: l.sortOrder })),
    }));

    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
