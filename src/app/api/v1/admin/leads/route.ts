import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { assignments, consultantProfiles, leads } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError } from '@/lib/api-helpers';

export async function GET() {
  try {
    await requireRole(['operations', 'admin']);
    const allLeads = await db.select().from(leads).orderBy(desc(leads.createdAt));
    const activeAsgns = await db
      .select({
        id: assignments.id,
        leadId: assignments.leadId,
        consultantUserId: assignments.consultantUserId,
        consultantName: consultantProfiles.displayName,
        status: assignments.status,
      })
      .from(assignments)
      .leftJoin(consultantProfiles, eq(assignments.consultantUserId, consultantProfiles.userId))
      .where(eq(assignments.activeLeadGuard, assignments.leadId));

    const map = new Map(activeAsgns.map((a) => [a.leadId, a]));
    const items = allLeads.map((l) => ({
      ...l,
      activeAssignment: map.get(l.id) || null,
    }));
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
