import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { assignments, leads } from '@/db/schema';
import { getAuthContext, hasAnyRole } from '@/lib/auth';
import { handleApiError, jsonError } from '@/lib/api-helpers';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const ctx = await getAuthContext();
    const rows = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
    const lead = rows[0];
    if (!lead) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy yêu cầu.');

    const isOps = hasAnyRole(ctx.user, ['operations', 'admin']);
    const isOwner =
      (ctx.user && lead.ownerUserId === ctx.user.id) ||
      (ctx.guestSessionHash && lead.ownerGuestSessionHash === ctx.guestSessionHash);

    let isAssignedConsultant = false;
    if (ctx.user) {
      const asgn = await db
        .select()
        .from(assignments)
        .where(eq(assignments.activeLeadGuard, id))
        .limit(1);
      isAssignedConsultant = asgn[0]?.consultantUserId === ctx.user.id;
    }

    if (!isOps && !isOwner && !isAssignedConsultant) {
      return jsonError(403, 'FORBIDDEN', 'Bạn không có quyền xem trạng thái yêu cầu này.');
    }

    return NextResponse.json({
      lead_id: lead.id,
      status: lead.status,
      handoff_state: lead.handoffState,
      expected_contact_window:
        lead.handoffState === 'waiting'
          ? 'Đang chờ điều phối viên phân công'
          : 'Trong giờ làm việc (SLA mục tiêu 30 phút)',
    });
  } catch (err) {
    return handleApiError(err);
  }
}
