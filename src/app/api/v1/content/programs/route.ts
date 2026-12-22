import { NextResponse } from 'next/server';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { programs } from '@/db/schema';
import { handleApiError } from '@/lib/api-helpers';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const service = searchParams.get('service');
    const q = (searchParams.get('q') || '').trim().toLowerCase();

    const rows = service
      ? await db
          .select()
          .from(programs)
          .where(and(eq(programs.status, 'published'), eq(programs.serviceSlug, service)))
          .orderBy(asc(programs.sortOrder))
      : await db
          .select()
          .from(programs)
          .where(eq(programs.status, 'published'))
          .orderBy(asc(programs.sortOrder));

    const items = q
      ? rows.filter((p) => `${p.title} ${p.summary} ${p.tag}`.toLowerCase().includes(q))
      : rows;

    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
