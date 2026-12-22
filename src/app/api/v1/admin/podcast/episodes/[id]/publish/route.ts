import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { auditLogs, podcastEpisodes } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const schema = z.object({
  publish_at: z.string().optional().nullable(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireRole(['publisher', 'admin']);
    const body = schema.parse(await req.json().catch(() => ({})));

    const rows = await db.select().from(podcastEpisodes).where(eq(podcastEpisodes.id, id)).limit(1);
    const ep = rows[0];
    if (!ep) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy tập Podcast.');

    // Block publishing failed or missing media
    if (ep.mediaStatus === 'failed') {
      return jsonError(422, 'MEDIA_FAILED', 'Không thể phát hành tập có trạng thái media failed.');
    }
    if (!ep.mediaUrl && !ep.embedUrl && ep.mediaStatus !== 'ready') {
      return jsonError(422, 'MEDIA_NOT_READY', 'Cần hoàn tất media (media_status=ready) hoặc gắn embed URL trước khi phát hành.');
    }

    const publishDate = body.publish_at ? new Date(body.publish_at) : new Date();
    const isFuture = publishDate.getTime() > Date.now() + 60_000;
    const newStatus = isFuture ? 'scheduled' : 'published';

    await db
      .update(podcastEpisodes)
      .set({
        status: newStatus,
        publishAt: publishDate,
        reviewedBy: user.id,
      })
      .where(eq(podcastEpisodes.id, id));

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'publisher',
      action: 'podcast.publish',
      entityType: 'podcast_episode',
      entityId: id,
      metadataJson: { status: newStatus, publish_at: publishDate.toISOString() },
    });

    return NextResponse.json({ status: newStatus });
  } catch (err) {
    return handleApiError(err);
  }
}
