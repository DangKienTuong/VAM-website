import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { activities, auditLogs, documents, posts, programs, services } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ collection: string; id: string }> }
) {
  try {
    const user = await requireRole(['publisher', 'admin']);
    const { collection, id } = await params;

    if (collection === 'posts') {
      await db.update(posts).set({ status: 'published', publishedAt: new Date() }).where(eq(posts.id, id));
    } else if (collection === 'services') {
      await db.update(services).set({ status: 'published' }).where(eq(services.id, id));
    } else if (collection === 'programs') {
      await db.update(programs).set({ status: 'published' }).where(eq(programs.id, id));
    } else if (collection === 'activities') {
      await db.update(activities).set({ status: 'published' }).where(eq(activities.id, id));
    } else if (collection === 'documents') {
      await db.update(documents).set({ status: 'published' }).where(eq(documents.id, id));
    } else {
      return jsonError(404, 'INVALID_COLLECTION', 'Bộ dữ liệu không hợp lệ.');
    }

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'publisher',
      action: 'content.publish',
      entityType: collection,
      entityId: id,
    });

    return NextResponse.json({ id, status: 'published' });
  } catch (err) {
    return handleApiError(err);
  }
}
