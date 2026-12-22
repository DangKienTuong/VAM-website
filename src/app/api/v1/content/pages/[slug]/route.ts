import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { activities, posts, programs, services } from '@/db/schema';
import { handleApiError, jsonError } from '@/lib/api-helpers';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const svc = await db.select().from(services).where(and(eq(services.slug, slug), eq(services.status, 'published'))).limit(1);
    if (svc[0]) return NextResponse.json({ type: 'service', data: svc[0] });

    const prg = await db.select().from(programs).where(and(eq(programs.slug, slug), eq(programs.status, 'published'))).limit(1);
    if (prg[0]) return NextResponse.json({ type: 'program', data: prg[0] });

    const act = await db.select().from(activities).where(and(eq(activities.slug, slug), eq(activities.status, 'published'))).limit(1);
    if (act[0]) return NextResponse.json({ type: 'activity', data: act[0] });

    const post = await db.select().from(posts).where(and(eq(posts.slug, slug), eq(posts.status, 'published'))).limit(1);
    if (post[0]) return NextResponse.json({ type: 'post', data: post[0] });

    return jsonError(404, 'NOT_FOUND', 'Không tìm thấy trang nội dung.');
  } catch (err) {
    return handleApiError(err);
  }
}
