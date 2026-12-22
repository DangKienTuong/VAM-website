import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { documents } from '@/db/schema';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    const items = await db
      .select()
      .from(documents)
      .where(eq(documents.status, 'published'))
      .orderBy(asc(documents.sortOrder));
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
