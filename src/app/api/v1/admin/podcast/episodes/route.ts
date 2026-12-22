import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { auditLogs, podcastEpisodes } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const createSchema = z.object({
  title: z.string().min(3).max(255),
  slug: z.string().min(3).max(160).regex(/^[a-z0-9-]+$/, 'Slug chỉ dùng chữ thường, số và dấu gạch ngang'),
  series_id: z.string().min(1),
  topic_label: z.string().max(120).optional().default('ĐÀO TẠO & ỨNG DỤNG'),
  summary: z.string().max(2000).optional().default(''),
  guest_name: z.string().max(150).optional(),
  embed_url: z.string().url().optional().nullable().or(z.literal('')),
  media_url: z.string().max(500).optional().nullable(),
  media_status: z.enum(['pending', 'processing', 'ready', 'failed']).optional().default('pending'),
});

export async function GET() {
  try {
    await requireRole(['content_editor', 'publisher', 'operations', 'admin']);
    const items = await db.select().from(podcastEpisodes).orderBy(desc(podcastEpisodes.createdAt));
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRole(['content_editor', 'publisher', 'admin']);
    const body = createSchema.parse(await req.json());

    const exists = await db
      .select({ id: podcastEpisodes.id })
      .from(podcastEpisodes)
      .where(eq(podcastEpisodes.slug, body.slug))
      .limit(1);
    if (exists[0]) return jsonError(409, 'SLUG_EXISTS', 'Slug tập Podcast đã tồn tại.');

    const id = newId();
    const mediaStatus = body.embed_url || body.media_url ? 'ready' : body.media_status;

    await db.insert(podcastEpisodes).values({
      id,
      seriesId: body.series_id,
      slug: body.slug,
      title: body.title,
      topicLabel: body.topic_label,
      summary: body.summary,
      guestName: body.guest_name || null,
      hostName: 'VAM Podcast',
      mediaStatus,
      mediaUrl: body.media_url || null,
      embedUrl: body.embed_url || null,
      chaptersJson: [],
      questionsJson: [],
      status: 'draft',
    });

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'content_editor',
      action: 'podcast.create_draft',
      entityType: 'podcast_episode',
      entityId: id,
    });

    return NextResponse.json({ id, status: 'draft' }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
