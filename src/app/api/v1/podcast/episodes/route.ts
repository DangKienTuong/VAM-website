import { NextResponse } from 'next/server';
import { and, desc, eq, lte, or, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { podcastEpisodes, podcastSeries } from '@/db/schema';
import { handleApiError } from '@/lib/api-helpers';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const seriesSlug = searchParams.get('series') || '';

    const seriesList = await db
      .select()
      .from(podcastSeries)
      .where(eq(podcastSeries.status, 'published'));

    const now = new Date();
    const rows = await db
      .select()
      .from(podcastEpisodes)
      .where(
        and(
          eq(podcastEpisodes.status, 'published'),
          or(isNull(podcastEpisodes.publishAt), lte(podcastEpisodes.publishAt, now))
        )
      )
      .orderBy(desc(podcastEpisodes.publishAt));

    const seriesMap = new Map(seriesList.map((s) => [s.id, s]));
    let items = rows.map((ep) => ({
      ...ep,
      series: seriesMap.get(ep.seriesId) || null,
    }));

    if (seriesSlug) {
      items = items.filter((ep) => ep.series?.slug === seriesSlug);
    }
    if (q) {
      items = items.filter((ep) =>
        `${ep.title} ${ep.guestName || ''} ${ep.topicLabel} ${ep.summary}`.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ items, series: seriesList, next_cursor: null });
  } catch (err) {
    return handleApiError(err);
  }
}
