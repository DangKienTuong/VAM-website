import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { activities } from '@/db/schema';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    const items = await db
      .select()
      .from(activities)
      .where(eq(activities.status, 'published'))
      .orderBy(asc(activities.sortOrder));
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
