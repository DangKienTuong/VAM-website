import { NextResponse } from 'next/server';
import { z } from 'zod';
import { hasAnyRole, requireAuth } from '@/lib/auth';
import { updateLeadStatus } from '@/lib/lead-router';
import { handleApiError } from '@/lib/api-helpers';

const patchSchema = z.object({
  status: z.enum(['contacted', 'qualified', 'won', 'lost']),
  note: z.string().max(2000).optional(),
  outcome_reason: z.string().max(1000).optional(),
  next_contact_at: z.string().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    const body = patchSchema.parse(await req.json());
    const isOps = hasAnyRole(user, ['operations', 'admin']);
    const result = await updateLeadStatus(id, user.id, isOps, body);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
