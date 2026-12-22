import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    const items = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.status, 'published'))
      .orderBy(asc(teamMembers.sortOrder));
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
