import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { acceptAssignment } from '@/lib/lead-router';
import { handleApiError } from '@/lib/api-helpers';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireRole(['consultant', 'operations', 'admin']);
    const res = await acceptAssignment(id, user.id);
    return NextResponse.json(res);
  } catch (err) {
    return handleApiError(err);
  }
}
