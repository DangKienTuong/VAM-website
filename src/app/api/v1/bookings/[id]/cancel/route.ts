import { NextResponse } from 'next/server';
import { z } from 'zod';
import { hasAnyRole, requireAuth } from '@/lib/auth';
import { cancelBooking } from '@/lib/booking-engine';
import { handleApiError } from '@/lib/api-helpers';

const schema = z.object({
  reason: z.string().min(2, 'Vui lòng nhập lý do hủy').max(500),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    const body = schema.parse(await req.json());
    const isOps = hasAnyRole(user, ['operations', 'admin']);
    const result = await cancelBooking(id, user.id, isOps, body.reason);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
