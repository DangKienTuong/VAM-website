import { NextResponse } from 'next/server';
import { desc, eq, or } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { bookings, expertProfiles, expertServices, users } from '@/db/schema';
import { hasAnyRole, requireAuth } from '@/lib/auth';
import { createBookingHold } from '@/lib/booking-engine';
import { handleApiError } from '@/lib/api-helpers';

const createSchema = z.object({
  service_id: z.string().min(1),
  starts_at: z.string().min(1),
  timezone: z.string().optional().default('Asia/Ho_Chi_Minh'),
  note: z.string().max(1000).optional(),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const isOps = hasAnyRole(user, ['operations', 'admin']);

    const expRows = await db
      .select({ id: expertProfiles.id })
      .from(expertProfiles)
      .where(eq(expertProfiles.userId, user.id))
      .limit(1);
    const myExpertId = expRows[0]?.id;

    const baseQuery = db
      .select({
        id: bookings.id,
        serviceId: bookings.serviceId,
        serviceTitle: expertServices.title,
        expertId: bookings.expertId,
        expertName: expertProfiles.displayName,
        customerId: bookings.customerId,
        customerName: users.fullName,
        customerEmail: users.email,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        timezone: bookings.timezone,
        status: bookings.status,
        holdExpiresAt: bookings.holdExpiresAt,
        paymentState: bookings.paymentState,
        cancelReason: bookings.cancelReason,
        note: bookings.note,
      })
      .from(bookings)
      .innerJoin(expertServices, eq(bookings.serviceId, expertServices.id))
      .innerJoin(expertProfiles, eq(bookings.expertId, expertProfiles.id))
      .innerJoin(users, eq(bookings.customerId, users.id));

    const items = isOps
      ? await baseQuery.orderBy(desc(bookings.startsAt))
      : myExpertId
        ? await baseQuery
            .where(or(eq(bookings.customerId, user.id), eq(bookings.expertId, myExpertId)))
            .orderBy(desc(bookings.startsAt))
        : await baseQuery
            .where(eq(bookings.customerId, user.id))
            .orderBy(desc(bookings.startsAt));

    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = createSchema.parse(await req.json());
    const idempotencyKey = req.headers.get('idempotency-key') || '';
    const result = await createBookingHold(body, user.id, idempotencyKey);
    return NextResponse.json(result.body, { status: result.statusCode });
  } catch (err) {
    return handleApiError(err);
  }
}
