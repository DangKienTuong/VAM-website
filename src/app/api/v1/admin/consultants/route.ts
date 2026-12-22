import { NextResponse } from 'next/server';
import { asc } from 'drizzle-orm';
import { db } from '@/db';
import { consultantPoolMemberships, consultantPools, consultantProfiles } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    await requireRole(['operations', 'admin']);
    const pools = await db.select().from(consultantPools);
    const profiles = await db
      .select()
      .from(consultantProfiles)
      .orderBy(asc(consultantProfiles.displayName));
    const memberships = await db.select().from(consultantPoolMemberships);

    return NextResponse.json({ pools, consultants: profiles, memberships });
  } catch (err) {
    return handleApiError(err);
  }
}
