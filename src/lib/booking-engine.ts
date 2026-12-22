import { and, eq, gt, lt, or } from 'drizzle-orm';
import { db } from '@/db';
import {
  auditLogs,
  bookings,
  expertProfiles,
  expertServices,
  idempotencyRecords,
} from '@/db/schema';
import { AppError, hashPayload, newId } from './api-helpers';

const HOLD_TTL_MINUTES = 15;

export async function createBookingHold(
  input: { service_id: string; starts_at: string; timezone?: string; note?: string },
  customerId: string,
  idempotencyKey: string
) {
  if (!idempotencyKey || idempotencyKey.trim().length < 6) {
    throw new AppError(422, 'MISSING_IDEMPOTENCY_KEY', 'Thiếu Idempotency-Key hợp lệ.');
  }

  const startsAt = new Date(input.starts_at);
  if (Number.isNaN(startsAt.getTime())) {
    throw new AppError(422, 'INVALID_TIME', 'Thời gian bắt đầu không hợp lệ.');
  }

  const actorScope = `user:${customerId}`;
  const operation = 'POST /api/v1/bookings';
  const requestHash = hashPayload(input);

  return db.transaction(async (tx) => {
    // 1. Idempotency check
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
        throw new AppError(409, 'IDEMPOTENCY_CONFLICT', 'Idempotency-Key đã được dùng cho phiên đặt lịch khác.');
      }
      return {
        statusCode: existing[0].statusCode,
        body: existing[0].responseJson as {
          booking_id: string;
          status: string;
          hold_expires_at: string;
        },
      };
    }

    const svcRows = await tx
      .select()
      .from(expertServices)
      .where(and(eq(expertServices.id, input.service_id), eq(expertServices.status, 'active')))
      .limit(1);
    const svc = svcRows[0];
    if (!svc) throw new AppError(404, 'SERVICE_NOT_FOUND', 'Không tìm thấy gói tư vấn.');

    const expRows = await tx
      .select()
      .from(expertProfiles)
      .where(and(eq(expertProfiles.id, svc.expertId), eq(expertProfiles.isApproved, true)))
      .for('update');
    if (!expRows[0]) throw new AppError(404, 'EXPERT_NOT_FOUND', 'Chuyên gia chưa được duyệt.');

    const now = new Date();
    const endsAt = new Date(startsAt.getTime() + svc.durationMinutes * 60 * 1000);

    // 2. Expire stale holds for this expert first (never touches confirmed bookings)
    await tx
      .update(bookings)
      .set({ status: 'expired' })
      .where(
        and(
          eq(bookings.expertId, svc.expertId),
          eq(bookings.status, 'held'),
          lt(bookings.holdExpiresAt, now)
        )
      );

    // 3. Reject ANY overlapping interval for active held or confirmed bookings
    const overlapping = await tx
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.expertId, svc.expertId),
          or(
            eq(bookings.status, 'confirmed'),
            and(eq(bookings.status, 'held'), gt(bookings.holdExpiresAt, now))
          ),
          lt(bookings.startsAt, endsAt),
          gt(bookings.endsAt, startsAt)
        )
      )
      .for('update');

    if (overlapping.length > 0) {
      throw new AppError(
        409,
        'SLOT_CONFLICT',
        'Khung giờ này đã được giữ chỗ hoặc đã xác nhận (trùng khoảng thời gian).'
      );
    }

    const bookingId = newId();
    const holdExpiresAt = new Date(now.getTime() + HOLD_TTL_MINUTES * 60 * 1000);

    await tx.insert(bookings).values({
      id: bookingId,
      serviceId: svc.id,
      expertId: svc.expertId,
      customerId,
      startsAt,
      endsAt,
      timezone: input.timezone || 'Asia/Ho_Chi_Minh',
      status: 'held',
      holdExpiresAt,
      paymentState: 'not_applicable',
      note: input.note || null,
    });

    await tx.insert(auditLogs).values({
      id: newId(),
      actorUserId: customerId,
      actorRole: 'member',
      action: 'booking.hold',
      entityType: 'booking',
      entityId: bookingId,
      metadataJson: { expert_id: svc.expertId, starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString() },
    });

    const responseBody = {
      booking_id: bookingId,
      status: 'held',
      hold_expires_at: holdExpiresAt.toISOString(),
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

export async function confirmBooking(bookingId: string, actorUserId: string, isOps: boolean) {
  return db.transaction(async (tx) => {
    const rows = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).for('update');
    const b = rows[0];
    if (!b) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy lịch hẹn.');
    if (!isOps && b.customerId !== actorUserId) {
      throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền xác nhận lịch hẹn này.');
    }
    if (b.status !== 'held') {
      throw new AppError(409, 'INVALID_STATE', `Không thể xác nhận lịch hẹn ở trạng thái ${b.status}.`);
    }
    if (b.holdExpiresAt && b.holdExpiresAt.getTime() < Date.now()) {
      await tx.update(bookings).set({ status: 'expired' }).where(eq(bookings.id, bookingId));
      throw new AppError(409, 'HOLD_EXPIRED', 'Thời gian giữ chỗ đã hết hạn. Vui lòng chọn lại khung giờ.');
    }

    await tx.update(bookings).set({ status: 'confirmed', holdExpiresAt: null }).where(eq(bookings.id, bookingId));

    await tx.insert(auditLogs).values({
      id: newId(),
      actorUserId,
      actorRole: isOps ? 'operations' : 'member',
      action: 'booking.confirm',
      entityType: 'booking',
      entityId: bookingId,
    });

    return { booking_id: bookingId, status: 'confirmed' };
  });
}

export async function cancelBooking(bookingId: string, actorUserId: string, isOps: boolean, reason: string) {
  return db.transaction(async (tx) => {
    const rows = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).for('update');
    const b = rows[0];
    if (!b) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy lịch hẹn.');

    const expRows = await tx.select().from(expertProfiles).where(eq(expertProfiles.id, b.expertId)).limit(1);
    const isExpertOwner = expRows[0]?.userId === actorUserId;

    if (!isOps && b.customerId !== actorUserId && !isExpertOwner) {
      throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền hủy lịch hẹn này.');
    }
    if (['cancelled', 'completed', 'expired'].includes(b.status)) {
      throw new AppError(409, 'INVALID_STATE', `Lịch hẹn đang ở trạng thái ${b.status}.`);
    }

    await tx
      .update(bookings)
      .set({ status: 'cancelled', cancelReason: reason, holdExpiresAt: null })
      .where(eq(bookings.id, bookingId));

    await tx.insert(auditLogs).values({
      id: newId(),
      actorUserId,
      actorRole: isOps ? 'operations' : isExpertOwner ? 'expert' : 'member',
      action: 'booking.cancel',
      entityType: 'booking',
      entityId: bookingId,
      reason,
    });

    return { status: 'cancelled', refund_state: 'not_applicable' };
  });
}
