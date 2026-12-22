import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import { declineAssignment } from '@/lib/lead-router';
import { handleApiError } from '@/lib/api-helpers';

const schema = z.object({
  reason: z.string().min(3, 'Vui lòng nhập lý do từ chối').max(500),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireRole(['consultant', 'operations', 'admin']);
    const body = schema.parse(await req.json());
    const res = await declineAssignment(id, user.id, body.reason);
    return NextResponse.json(res);
  } catch (err) {
    return handleApiError(err);
  }
}
