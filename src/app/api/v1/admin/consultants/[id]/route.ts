import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { auditLogs, consultantProfiles } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const schema = z.object({
  isAvailable: z.boolean().optional(),
  maxCapacity: z.number().int().min(1).max(50).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireRole(['operations', 'admin']);
    const body = schema.parse(await req.json());

    const rows = await db
      .select()
      .from(consultantProfiles)
      .where(eq(consultantProfiles.userId, id))
      .limit(1);
    if (!rows[0]) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy tư vấn viên.');

    await db
      .update(consultantProfiles)
      .set({
        isAvailable: body.isAvailable !== undefined ? body.isAvailable : rows[0].isAvailable,
        maxCapacity: body.maxCapacity !== undefined ? body.maxCapacity : rows[0].maxCapacity,
      })
      .where(eq(consultantProfiles.userId, id));

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'operations',
      action: 'consultant.config_update',
      entityType: 'consultant',
      entityId: id,
      metadataJson: body as Record<string, unknown>,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
