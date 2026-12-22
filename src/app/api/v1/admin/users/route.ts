import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { auditLogs, userRoles, users } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, newId } from '@/lib/api-helpers';

const ALLOWED_ROLES = [
  'member',
  'consultant',
  'instructor',
  'expert',
  'operations',
  'content_editor',
  'publisher',
  'reviewer',
  'partner_admin',
  'admin',
];

const patchSchema = z.object({
  user_id: z.string().min(1),
  role: z.string().refine((r) => ALLOWED_ROLES.includes(r), 'Vai trò không hợp lệ'),
  action: z.enum(['grant', 'revoke']),
});

export async function GET() {
  try {
    await requireRole(['admin']);
    const userRows = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        organization: users.organization,
        status: users.status,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(asc(users.email));

    const roleRows = await db.select().from(userRoles);
    const byUser = new Map<string, string[]>();
    for (const r of roleRows) {
      const list = byUser.get(r.userId) || [];
      list.push(r.role);
      byUser.set(r.userId, list);
    }

    return NextResponse.json({
      items: userRows.map((u) => ({
        ...u,
        roles: byUser.get(u.id) || [],
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireRole(['admin']);
    const body = patchSchema.parse(await req.json());

    if (body.action === 'grant') {
      await db
        .insert(userRoles)
        .values({
          id: newId(),
          userId: body.user_id,
          role: body.role,
          grantedBy: admin.id,
        })
        .onDuplicateKeyUpdate({ set: { role: body.role } });
    } else {
      const all = await db.select().from(userRoles).where(eq(userRoles.userId, body.user_id));
      const target = all.find((x) => x.role === body.role);
      if (target) {
        await db.delete(userRoles).where(eq(userRoles.id, target.id));
      }
    }

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: admin.id,
      actorRole: 'admin',
      action: `role.${body.action}`,
      entityType: 'user',
      entityId: body.user_id,
      metadataJson: { role: body.role },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
