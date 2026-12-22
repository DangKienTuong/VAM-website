import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { applications, auditLogs, expertProfiles, userRoles, users } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const schema = z.object({
  decision: z.enum(['approved', 'rejected', 'needs_changes']),
  reason: z.string().min(3, 'Vui lòng nhập nhận xét/lý do').max(1000),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const reviewer = await requireRole(['reviewer', 'operations', 'admin']);
    const body = schema.parse(await req.json());

    const result = await db.transaction(async (tx) => {
      const rows = await tx.select().from(applications).where(eq(applications.id, id)).for('update');
      const app = rows[0];
      if (!app) throw { status: 404, code: 'NOT_FOUND', message: 'Không tìm thấy hồ sơ.' };

      await tx
        .update(applications)
        .set({
          status: body.decision,
          reviewReason: body.reason,
          reviewedBy: reviewer.id,
          reviewedAt: new Date(),
        })
        .where(eq(applications.id, id));

      // Grant professional role (instructor or expert) atomically on approval; NEVER grants internal sales consultant
      if (body.decision === 'approved') {
        await tx
          .insert(userRoles)
          .values({
            id: newId(),
            userId: app.userId,
            role: app.type,
            grantedBy: reviewer.id,
          })
          .onDuplicateKeyUpdate({ set: { role: app.type } });

        if (app.type === 'expert') {
          const uRows = await tx.select().from(users).where(eq(users.id, app.userId)).limit(1);
          const uName = uRows[0]?.fullName || 'Chuyên gia VAM';
          const slugBase = uName
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
          await tx
            .insert(expertProfiles)
            .values({
              id: newId(),
              userId: app.userId,
              slug: `${slugBase}-${app.userId.slice(0, 6)}`,
              displayName: uName,
              headline: app.expertise,
              bio: app.experience,
              domainsJson: [app.expertise],
              isApproved: true,
              status: 'active',
            })
            .onDuplicateKeyUpdate({ set: { isApproved: true, status: 'active' } });
        }
      }

      await tx.insert(auditLogs).values({
        id: newId(),
        actorUserId: reviewer.id,
        actorRole: 'reviewer',
        action: `application.${body.decision}`,
        entityType: 'application',
        entityId: id,
        reason: body.reason,
        metadataJson: { applicant_id: app.userId, type: app.type },
      });

      return { status: body.decision };
    });

    if (!result) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ.');
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
