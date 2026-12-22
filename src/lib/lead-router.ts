import { and, asc, eq, inArray, lt, ne, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  assignments,
  auditLogs,
  consents,
  consultantPoolMemberships,
  consultantPools,
  consultantProfiles,
  conversations,
  idempotencyRecords,
  leadInteractions,
  leads,
  outbox,
  policyVersions,
  programs,
  services,
} from '@/db/schema';
import { AppError, hashPayload, newId } from './api-helpers';
import type { AuthContext } from './auth';
import { getActorScope } from './auth';

export interface BriefItemInput {
  type: 'service' | 'program';
  id?: string;
  slug?: string;
  version?: number;
}

export interface CreateLeadInput {
  conversation_id?: string | null;
  name: string;
  email?: string | null;
  phone?: string | null;
  organization?: string | null;
  audience?: string;
  service_code: string;
  goal: string;
  timeline?: string;
  consent: {
    accepted: boolean;
    notice_version: string;
  };
  source?: {
    page?: string;
    referral_code?: string | null;
    utm_campaign?: string | null;
  };
  context?: {
    audience_id?: string;
    service_ids?: string[];
    program_ids?: string[];
    brief_items?: BriefItemInput[];
    source_page_id?: string;
    source_path?: string;
    activity_id?: string;
  };
  click_id?: string | null;
}

export async function createLeadWithRouting(
  input: CreateLeadInput,
  ctx: AuthContext,
  idempotencyKey: string
): Promise<{
  statusCode: number;
  body: {
    lead_id: string;
    status: string;
    handoff_state: string;
    request_id: string;
    duplicate?: boolean;
  };
}> {
  if (!idempotencyKey || idempotencyKey.trim().length < 6) {
    throw new AppError(422, 'MISSING_IDEMPOTENCY_KEY', 'Thiếu Idempotency-Key hợp lệ.');
  }
  if (!input.email?.trim() && !input.phone?.trim()) {
    throw new AppError(422, 'CONTACT_REQUIRED', 'Vui lòng nhập ít nhất email hoặc số điện thoại.');
  }
  if (!input.consent?.accepted) {
    throw new AppError(422, 'CONSENT_REQUIRED', 'Vui lòng đồng ý với thông báo quyền riêng tư.');
  }

  const actorScope = getActorScope(ctx);
  const operation = 'POST /api/v1/leads';
  const requestHash = hashPayload(input);
  const requestId = newId();

  return db.transaction(async (tx) => {
    // 1. Check idempotency
    const existing = await tx
      .select()
      .from(idempotencyRecords)
      .where(
        and(
          eq(idempotencyRecords.actorScope, actorScope),
          eq(idempotencyRecords.operation, operation),
          eq(idempotencyRecords.idempotencyKey, idempotencyKey)
        )
      )
      .limit(1);

    if (existing[0]) {
      if (existing[0].requestHash !== requestHash) {
        throw new AppError(
          409,
          'IDEMPOTENCY_CONFLICT',
          'Idempotency-Key đã được sử dụng cho một nội dung yêu cầu khác.'
        );
      }
      return {
        statusCode: existing[0].statusCode,
        body: {
          ...(existing[0].responseJson as {
            lead_id: string;
            status: string;
            handoff_state: string;
            request_id: string;
          }),
          duplicate: true,
        },
      };
    }

    // 2. Verify active policy notice version
    const policyRows = await tx
      .select()
      .from(policyVersions)
      .where(eq(policyVersions.versionCode, input.consent.notice_version))
      .limit(1);

    if (!policyRows[0]) {
      throw new AppError(422, 'INVALID_CONSENT_VERSION', 'Phiên bản chính sách quyền riêng tư không hợp lệ.');
    }

    // 3. Verify conversation ownership if passed
    if (input.conversation_id) {
      const conv = await tx
        .select()
        .from(conversations)
        .where(eq(conversations.id, input.conversation_id))
        .limit(1);

      if (!conv[0]) {
        throw new AppError(404, 'CONVERSATION_NOT_FOUND', 'Không tìm thấy phiên hội thoại.');
      }
      const ownsConv =
        (ctx.user && conv[0].ownerUserId === ctx.user.id) ||
        (ctx.guestSessionHash && conv[0].ownerGuestSessionHash === ctx.guestSessionHash);
      if (!ownsConv) {
        throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền liên kết phiên hội thoại này.');
      }
    }

    // 4. Resolve brief_items display snapshots server-side from published services/programs
    const resolvedBrief: Array<{ type: string; id: string; slug: string; title: string; version: number }> = [];
    for (const item of input.context?.brief_items || []) {
      if (item.type === 'service') {
        const rows = item.id
          ? await tx.select().from(services).where(and(eq(services.id, item.id), eq(services.status, 'published'))).limit(1)
          : item.slug
            ? await tx.select().from(services).where(and(eq(services.slug, item.slug), eq(services.status, 'published'))).limit(1)
            : [];
        if (rows[0]) {
          resolvedBrief.push({
            type: 'service',
            id: rows[0].id,
            slug: rows[0].slug,
            title: rows[0].title,
            version: rows[0].revision,
          });
        }
      } else if (item.type === 'program') {
        const rows = item.id
          ? await tx.select().from(programs).where(and(eq(programs.id, item.id), eq(programs.status, 'published'))).limit(1)
          : item.slug
            ? await tx.select().from(programs).where(and(eq(programs.slug, item.slug), eq(programs.status, 'published'))).limit(1)
            : [];
        if (rows[0]) {
          resolvedBrief.push({
            type: 'program',
            id: rows[0].id,
            slug: rows[0].slug,
            title: rows[0].title,
            version: rows[0].revision,
          });
        }
      }
    }

    // 5. Record consent
    const consentId = newId();
    await tx.insert(consents).values({
      id: consentId,
      subjectType: ctx.user ? 'user' : 'guest',
      subjectHash: ctx.user ? ctx.user.id : ctx.guestSessionHash || 'anonymous',
      noticeVersion: input.consent.notice_version,
      purposesJson: ['advisory_contact', 'lead_routing'],
    });

    // 6. Lock eligible consultants in consistent order for atomic round-robin
    const poolRows = await tx
      .select()
      .from(consultantPools)
      .where(and(eq(consultantPools.code, 'general-advisory'), eq(consultantPools.isActive, true)))
      .limit(1);

    let chosenConsultant: { userId: string; displayName: string; poolId: string; slaMinutes: number } | null = null;
    if (poolRows[0]) {
      const members = await tx
        .select({ consultantUserId: consultantPoolMemberships.consultantUserId })
        .from(consultantPoolMemberships)
        .where(
          and(
            eq(consultantPoolMemberships.poolId, poolRows[0].id),
            eq(consultantPoolMemberships.isActive, true)
          )
        );

      const memberIds = members.map((m) => m.consultantUserId);
      if (memberIds.length > 0) {
        // Lock eligible rows ordered consistently by last_assigned_at ASC, user_id ASC
        const locked = await tx
          .select()
          .from(consultantProfiles)
          .where(
            and(
              inArray(consultantProfiles.userId, memberIds),
              eq(consultantProfiles.isAvailable, true),
              lt(consultantProfiles.activeLoad, consultantProfiles.maxCapacity)
            )
          )
          .orderBy(asc(consultantProfiles.lastAssignedAt), asc(consultantProfiles.userId))
          .for('update');

        if (locked[0]) {
          chosenConsultant = {
            userId: locked[0].userId,
            displayName: locked[0].displayName,
            poolId: poolRows[0].id,
            slaMinutes: poolRows[0].slaMinutes,
          };
        }
      }
    }

    const leadId = newId();
    const leadStatus = chosenConsultant ? 'assigned' : 'queued';
    const handoffState = chosenConsultant ? 'offered' : 'waiting';
    const briefSummary = resolvedBrief.length
      ? ` Quan tâm ${resolvedBrief.length} mục brief: ${resolvedBrief.map((b) => b.title).join(', ')}.`
      : '';
    const summary = `[Tóm tắt hệ thống] Đơn vị: ${input.organization || 'Chưa cung cấp'} (${input.audience || 'Doanh nghiệp'}). Dịch vụ: ${input.service_code}.${briefSummary}`;

    await tx.insert(leads).values({
      id: leadId,
      conversationId: input.conversation_id || null,
      ownerUserId: ctx.user?.id || null,
      ownerGuestSessionHash: ctx.guestSessionHash || null,
      name: input.name.trim(),
      email: input.email?.trim() || null,
      phone: input.phone?.trim() || null,
      organization: input.organization?.trim() || null,
      audience: input.audience || 'Doanh nghiệp',
      serviceCode: input.service_code,
      goal: input.goal.trim(),
      summary,
      timeline: input.timeline || 'Đang tìm hiểu',
      status: leadStatus,
      handoffState,
      sourceContextJson: (input.context || input.source || {}) as Record<string, unknown>,
      briefItemsJson: resolvedBrief,
      consentId,
      referralCode: input.source?.referral_code || null,
      clickId: input.click_id || null,
      utmCampaign: input.source?.utm_campaign || null,
    });

    let assignmentId: string | null = null;
    if (chosenConsultant) {
      assignmentId = newId();
      const expiresAt = new Date(Date.now() + chosenConsultant.slaMinutes * 60 * 1000);
      await tx.insert(assignments).values({
        id: assignmentId,
        leadId,
        consultantUserId: chosenConsultant.userId,
        poolId: chosenConsultant.poolId,
        status: 'offered',
        activeLeadGuard: leadId,
        expiresAt,
      });

      await tx
        .update(consultantProfiles)
        .set({
          activeLoad: sql`${consultantProfiles.activeLoad} + 1`,
          lastAssignedAt: new Date(),
        })
        .where(eq(consultantProfiles.userId, chosenConsultant.userId));

      await tx.insert(outbox).values({
        id: newId(),
        eventType: 'lead.assigned',
        payloadJson: {
          lead_id: leadId,
          assignment_id: assignmentId,
          consultant_user_id: chosenConsultant.userId,
          service_code: input.service_code,
        },
        status: 'pending',
      });
    } else {
      await tx.insert(outbox).values({
        id: newId(),
        eventType: 'lead.queued',
        payloadJson: {
          lead_id: leadId,
          service_code: input.service_code,
          reason: 'no_available_consultant',
        },
        status: 'pending',
      });
    }

    await tx.insert(leadInteractions).values({
      id: newId(),
      leadId,
      actorUserId: ctx.user?.id || null,
      action: chosenConsultant ? 'lead_created_and_offered' : 'lead_created_queued',
      note: chosenConsultant
        ? `Yêu cầu được tạo và chuyển tới ${chosenConsultant.displayName}.`
        : 'Yêu cầu được đưa vào hàng chờ điều phối (chưa có tư vấn viên trống lượt).',
    });

    await tx.insert(auditLogs).values({
      id: newId(),
      actorUserId: ctx.user?.id || null,
      actorRole: ctx.user ? ctx.user.roles.join(',') : 'guest',
      action: 'lead.create',
      entityType: 'lead',
      entityId: leadId,
      metadataJson: { status: leadStatus, assignment_id: assignmentId },
    });

    const responseBody = {
      lead_id: leadId,
      status: leadStatus,
      handoff_state: handoffState,
      request_id: requestId,
    };

    await tx.insert(idempotencyRecords).values({
      id: newId(),
      actorScope,
      operation,
      idempotencyKey,
      requestHash,
      statusCode: 201,
      responseJson: responseBody,
    });

    return { statusCode: 201, body: responseBody };
  });
}

export async function acceptAssignment(assignmentId: string, consultantUserId: string) {
  return db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(assignments)
      .where(eq(assignments.id, assignmentId))
      .for('update');

    const a = rows[0];
    if (!a) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy phân công.');
    if (a.consultantUserId !== consultantUserId) {
      throw new AppError(403, 'FORBIDDEN', 'Bạn không phải tư vấn viên được phân công yêu cầu này.');
    }
    if (a.status !== 'offered') {
      throw new AppError(409, 'STALE_ASSIGNMENT', 'Phân công không còn ở trạng thái chờ nhận.');
    }

    await tx
      .update(assignments)
      .set({ status: 'accepted', respondedAt: new Date() })
      .where(eq(assignments.id, assignmentId));

    await tx
      .update(leads)
      .set({ handoffState: 'accepted' })
      .where(eq(leads.id, a.leadId));

    await tx.insert(leadInteractions).values({
      id: newId(),
      leadId: a.leadId,
      actorUserId: consultantUserId,
      action: 'assignment_accepted',
      note: 'Tư vấn viên đã nhận xử lý yêu cầu.',
    });

    return { assignment_id: assignmentId, status: 'accepted' };
  });
}

export async function declineAssignment(assignmentId: string, consultantUserId: string, reason: string) {
  return db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(assignments)
      .where(eq(assignments.id, assignmentId))
      .for('update');

    const a = rows[0];
    if (!a) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy phân công.');
    if (a.consultantUserId !== consultantUserId) {
      throw new AppError(403, 'FORBIDDEN', 'Bạn không phải tư vấn viên được phân công yêu cầu này.');
    }
    if (a.status !== 'offered') {
      throw new AppError(409, 'STALE_ASSIGNMENT', 'Chỉ có thể từ chối phân công đang chờ nhận.');
    }

    await tx
      .update(assignments)
      .set({
        status: 'declined',
        activeLeadGuard: null,
        reason,
        respondedAt: new Date(),
      })
      .where(eq(assignments.id, assignmentId));

    await tx
      .update(consultantProfiles)
      .set({ activeLoad: sql`GREATEST(0, ${consultantProfiles.activeLoad} - 1)` })
      .where(eq(consultantProfiles.userId, consultantUserId));

    // Try reassigning to another eligible consultant (avoid immediate repeat offer)
    const nextCandidates = await tx
      .select()
      .from(consultantProfiles)
      .where(
        and(
          ne(consultantProfiles.userId, consultantUserId),
          eq(consultantProfiles.isAvailable, true),
          lt(consultantProfiles.activeLoad, consultantProfiles.maxCapacity)
        )
      )
      .orderBy(asc(consultantProfiles.lastAssignedAt), asc(consultantProfiles.userId))
      .for('update');

    let leadStatus = 'queued';
    let handoffState = 'waiting';
    if (nextCandidates[0]) {
      const next = nextCandidates[0];
      leadStatus = 'assigned';
      handoffState = 'offered';
      await tx.insert(assignments).values({
        id: newId(),
        leadId: a.leadId,
        consultantUserId: next.userId,
        poolId: a.poolId,
        status: 'offered',
        activeLeadGuard: a.leadId,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      });
      await tx
        .update(consultantProfiles)
        .set({
          activeLoad: sql`${consultantProfiles.activeLoad} + 1`,
          lastAssignedAt: new Date(),
        })
        .where(eq(consultantProfiles.userId, next.userId));
    }

    await tx
      .update(leads)
      .set({ status: leadStatus, handoffState })
      .where(eq(leads.id, a.leadId));

    await tx.insert(leadInteractions).values({
      id: newId(),
      leadId: a.leadId,
      actorUserId: consultantUserId,
      action: 'assignment_declined',
      note: `Từ chối: ${reason}. Trạng thái mới: ${leadStatus}.`,
    });

    return { status: 'declined', lead_status: leadStatus };
  });
}

const ALLOWED_LEAD_TRANSITIONS: Record<string, string[]> = {
  queued: ['assigned', 'contacted', 'qualified', 'won', 'lost'],
  assigned: ['contacted', 'qualified', 'won', 'lost'],
  contacted: ['qualified', 'won', 'lost'],
  qualified: ['won', 'lost'],
  won: [],
  lost: [],
};

export async function updateLeadStatus(
  leadId: string,
  actorUserId: string,
  isOps: boolean,
  payload: { status: 'contacted' | 'qualified' | 'won' | 'lost'; note?: string; outcome_reason?: string; next_contact_at?: string }
) {
  return db.transaction(async (tx) => {
    const leadRows = await tx.select().from(leads).where(eq(leads.id, leadId)).for('update');
    const lead = leadRows[0];
    if (!lead) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy yêu cầu.');

    const activeAsgnRows = await tx
      .select()
      .from(assignments)
      .where(eq(assignments.activeLeadGuard, leadId))
      .for('update');
    const activeAsgn = activeAsgnRows[0];

    if (!isOps && (!activeAsgn || activeAsgn.consultantUserId !== actorUserId)) {
      throw new AppError(403, 'FORBIDDEN', 'Bạn chỉ được cập nhật lead đang được phân công cho mình.');
    }

    const allowed = ALLOWED_LEAD_TRANSITIONS[lead.status] || [];
    if (!allowed.includes(payload.status) && lead.status !== payload.status) {
      throw new AppError(409, 'INVALID_TRANSITION', `Không thể chuyển trạng thái từ ${lead.status} sang ${payload.status}.`);
    }

    if ((payload.status === 'won' || payload.status === 'lost') && !payload.outcome_reason?.trim()) {
      throw new AppError(422, 'REASON_REQUIRED', 'Vui lòng nhập lý do khi đóng yêu cầu (won/lost).');
    }

    await tx
      .update(leads)
      .set({
        status: payload.status,
        outcomeReason: payload.outcome_reason?.trim() || lead.outcomeReason,
        nextContactAt: payload.next_contact_at ? new Date(payload.next_contact_at) : lead.nextContactAt,
      })
      .where(eq(leads.id, leadId));

    // Close active assignment and release consultant capacity on won/lost
    if ((payload.status === 'won' || payload.status === 'lost') && activeAsgn) {
      await tx
        .update(assignments)
        .set({ status: 'completed', activeLeadGuard: null, respondedAt: new Date() })
        .where(eq(assignments.id, activeAsgn.id));

      await tx
        .update(consultantProfiles)
        .set({ activeLoad: sql`GREATEST(0, ${consultantProfiles.activeLoad} - 1)` })
        .where(eq(consultantProfiles.userId, activeAsgn.consultantUserId));
    }

    await tx.insert(leadInteractions).values({
      id: newId(),
      leadId,
      actorUserId,
      action: `status_${payload.status}`,
      note: payload.note || payload.outcome_reason || `Chuyển trạng thái sang ${payload.status}.`,
    });

    await tx.insert(auditLogs).values({
      id: newId(),
      actorUserId,
      actorRole: isOps ? 'operations' : 'consultant',
      action: 'lead.status_update',
      entityType: 'lead',
      entityId: leadId,
      reason: payload.outcome_reason || payload.note || null,
      metadataJson: { from: lead.status, to: payload.status },
    });

    return { lead_id: leadId, status: payload.status };
  });
}

export async function reassignLead(
  leadId: string,
  targetConsultantUserId: string,
  actorUserId: string,
  reason: string
) {
  return db.transaction(async (tx) => {
    const leadRows = await tx.select().from(leads).where(eq(leads.id, leadId)).for('update');
    if (!leadRows[0]) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy yêu cầu.');

    const targetRows = await tx
      .select()
      .from(consultantProfiles)
      .where(eq(consultantProfiles.userId, targetConsultantUserId))
      .for('update');
    if (!targetRows[0]) throw new AppError(404, 'CONSULTANT_NOT_FOUND', 'Không tìm thấy tư vấn viên.');

    const activeRows = await tx
      .select()
      .from(assignments)
      .where(eq(assignments.activeLeadGuard, leadId))
      .for('update');

    if (activeRows[0]) {
      await tx
        .update(assignments)
        .set({ status: 'revoked', activeLeadGuard: null, reason })
        .where(eq(assignments.id, activeRows[0].id));

      await tx
        .update(consultantProfiles)
        .set({ activeLoad: sql`GREATEST(0, ${consultantProfiles.activeLoad} - 1)` })
        .where(eq(consultantProfiles.userId, activeRows[0].consultantUserId));
    }

    const newAssignmentId = newId();
    await tx.insert(assignments).values({
      id: newAssignmentId,
      leadId,
      consultantUserId: targetConsultantUserId,
      status: 'offered',
      activeLeadGuard: leadId,
      reason,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    await tx
      .update(consultantProfiles)
      .set({
        activeLoad: sql`${consultantProfiles.activeLoad} + 1`,
        lastAssignedAt: new Date(),
      })
      .where(eq(consultantProfiles.userId, targetConsultantUserId));

    await tx
      .update(leads)
      .set({ status: 'assigned', handoffState: 'offered' })
      .where(eq(leads.id, leadId));

    await tx.insert(leadInteractions).values({
      id: newId(),
      leadId,
      actorUserId,
      action: 'reassigned',
      note: `Điều phối sang ${targetRows[0].displayName}. Lý do: ${reason}`,
    });

    await tx.insert(auditLogs).values({
      id: newId(),
      actorUserId,
      actorRole: 'operations',
      action: 'lead.reassign',
      entityType: 'lead',
      entityId: leadId,
      reason,
      metadataJson: { to_consultant: targetConsultantUserId, assignment_id: newAssignmentId },
    });

    return { assignment_id: newAssignmentId };
  });
}
