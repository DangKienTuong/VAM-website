import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { services } from '@/db/schema';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    const items = await db
      .select()
      .from(services)
      .where(eq(services.status, 'published'))
      .orderBy(asc(services.sortOrder));
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
