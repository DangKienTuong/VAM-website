import { NextResponse } from 'next/server';
import { hasAnyRole, requireAuth } from '@/lib/auth';
import { confirmBooking } from '@/lib/booking-engine';
import { handleApiError } from '@/lib/api-helpers';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    const isOps = hasAnyRole(user, ['operations', 'admin']);
    const result = await confirmBooking(id, user.id, isOps);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
