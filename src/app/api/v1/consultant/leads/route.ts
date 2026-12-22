import { NextResponse } from 'next/server';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { assignments, leads } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError } from '@/lib/api-helpers';

export async function GET(req: Request) {
  try {
    const user = await requireRole(['consultant', 'operations', 'admin']);
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');

    const rows = await db
      .select({
        assignmentId: assignments.id,
        assignmentStatus: assignments.status,
        offeredAt: assignments.offeredAt,
        expiresAt: assignments.expiresAt,
        leadId: leads.id,
        name: leads.name,
        email: leads.email,
        phone: leads.phone,
        organization: leads.organization,
        audience: leads.audience,
        serviceCode: leads.serviceCode,
        goal: leads.goal,
        summary: leads.summary,
        timeline: leads.timeline,
        status: leads.status,
        handoffState: leads.handoffState,
        briefItemsJson: leads.briefItemsJson,
        createdAt: leads.createdAt,
      })
      .from(assignments)
      .innerJoin(leads, eq(assignments.leadId, leads.id))
      .where(
        and(
          eq(assignments.consultantUserId, user.id),
          eq(assignments.activeLeadGuard, leads.id)
        )
      )
      .orderBy(desc(assignments.offeredAt));

    const items = statusFilter ? rows.filter((r) => r.status === statusFilter) : rows;
    return NextResponse.json({ items, next_cursor: null });
  } catch (err) {
    return handleApiError(err);
  }
}
