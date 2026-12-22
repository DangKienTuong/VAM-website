import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import { reassignLead } from '@/lib/lead-router';
import { handleApiError } from '@/lib/api-helpers';

const schema = z.object({
  consultant_id: z.string().uuid('ID tư vấn viên không hợp lệ'),
  reason: z.string().min(3, 'Vui lòng nhập lý do điều phối').max(500),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireRole(['operations', 'admin']);
    const body = schema.parse(await req.json());
    const result = await reassignLead(id, body.consultant_id, user.id, body.reason);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
