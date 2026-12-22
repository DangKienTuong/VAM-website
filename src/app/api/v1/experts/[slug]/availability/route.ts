import { NextResponse } from 'next/server';
import { and, eq, gt, or } from 'drizzle-orm';
import { db } from '@/db';
import { bookings, expertProfiles } from '@/db/schema';
import { requireAuth } from '@/lib/auth';
import { handleApiError, jsonError } from '@/lib/api-helpers';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAuth();
    const { slug: idOrSlug } = await params;

    const exp = await db
      .select()
      .from(expertProfiles)
      .where(
        and(
          or(eq(expertProfiles.id, idOrSlug), eq(expertProfiles.slug, idOrSlug)),
          eq(expertProfiles.isApproved, true)
        )
      )
      .limit(1);
    if (!exp[0]) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy chuyên gia.');

    const expertId = exp[0].id;
    const now = new Date();
    const busy = await db
      .select({ startsAt: bookings.startsAt, endsAt: bookings.endsAt, status: bookings.status })
      .from(bookings)
      .where(
        and(
          eq(bookings.expertId, expertId),
          or(
            eq(bookings.status, 'confirmed'),
            and(eq(bookings.status, 'held'), gt(bookings.holdExpiresAt, now))
          )
        )
      );

    // Suggest next 5 working days (09:00, 14:00, 16:00 ICT)
    const slots: Array<{ starts_at: string; ends_at: string; available: boolean }> = [];
    for (let d = 1; d <= 5; d++) {
      for (const hour of [9, 14, 16]) {
        const s = new Date(now);
        s.setUTCDate(s.getUTCDate() + d);
        s.setUTCHours(hour - 7, 0, 0, 0); // Asia/Ho_Chi_Minh = UTC+7
        const e = new Date(s.getTime() + 60 * 60 * 1000);
        const overlaps = busy.some((b) => b.startsAt < e && b.endsAt > s);
        slots.push({
          starts_at: s.toISOString(),
          ends_at: e.toISOString(),
          available: !overlaps,
        });
      }
    }

    return NextResponse.json({ timezone: 'Asia/Ho_Chi_Minh', slots });
  } catch (err) {
    return handleApiError(err);
  }
}
