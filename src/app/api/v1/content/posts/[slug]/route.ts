import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { posts } from '@/db/schema';
import { handleApiError, jsonError } from '@/lib/api-helpers';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const rows = await db
      .select()
      .from(posts)
      .where(and(eq(posts.slug, slug), eq(posts.status, 'published')))
      .limit(1);
    if (!rows[0]) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy bài viết.');
    return NextResponse.json({ item: rows[0] });
  } catch (err) {
    return handleApiError(err);
  }
}
