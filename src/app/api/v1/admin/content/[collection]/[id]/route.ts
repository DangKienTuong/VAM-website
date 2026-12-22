import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { auditLogs, posts, programs, services } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ collection: string; id: string }> }
) {
  try {
    const user = await requireRole(['content_editor', 'publisher', 'admin']);
    const { collection, id } = await params;
    const body = (await req.json()) as { title?: string; summary?: string; status?: string };

    if (collection === 'posts') {
      await db
        .update(posts)
        .set({
          ...(body.title ? { title: body.title } : {}),
          ...(body.summary ? { intro: body.summary } : {}),
          ...(body.status ? { status: body.status } : {}),
        })
        .where(eq(posts.id, id));
    } else if (collection === 'services') {
      await db
        .update(services)
        .set({
          ...(body.title ? { title: body.title } : {}),
          ...(body.summary ? { line: body.summary } : {}),
          ...(body.status ? { status: body.status } : {}),
        })
        .where(eq(services.id, id));
    } else if (collection === 'programs') {
      await db
        .update(programs)
        .set({
          ...(body.title ? { title: body.title } : {}),
          ...(body.summary ? { summary: body.summary } : {}),
          ...(body.status ? { status: body.status } : {}),
        })
        .where(eq(programs.id, id));
    } else {
      return jsonError(404, 'INVALID_COLLECTION', 'Bộ dữ liệu không hợp lệ.');
    }

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'content_editor',
      action: 'content.patch',
      entityType: collection,
      entityId: id,
    });

    return NextResponse.json({ id, ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
