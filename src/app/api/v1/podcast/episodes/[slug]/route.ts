import { NextResponse } from 'next/server';
import { and, eq, isNull, lte, or } from 'drizzle-orm';
import { db } from '@/db';
import { podcastEpisodes } from '@/db/schema';
import { handleApiError, jsonError } from '@/lib/api-helpers';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const now = new Date();
    const rows = await db
      .select()
      .from(podcastEpisodes)
      .where(
        and(
          eq(podcastEpisodes.slug, slug),
          eq(podcastEpisodes.status, 'published'),
          or(isNull(podcastEpisodes.publishAt), lte(podcastEpisodes.publishAt, now))
        )
      )
      .limit(1);

    const ep = rows[0];
    if (!ep) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy tập Podcast đã phát hành.');

    return NextResponse.json({
      episode: ep,
      playback: ep.mediaStatus === 'ready' ? ep.embedUrl || ep.mediaUrl : null,
      chapters: ep.chaptersJson,
      transcript: ep.transcript,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
