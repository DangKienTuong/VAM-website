import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { posts } from '@/db/schema';
import { handleApiError } from '@/lib/api-helpers';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const rows = await db
      .select()
      .from(posts)
      .where(eq(posts.status, 'published'))
      .orderBy(desc(posts.publishedAt));

    const items = q
      ? rows.filter((p) => `${p.title} ${p.label} ${p.intro}`.toLowerCase().includes(q))
      : rows;
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
