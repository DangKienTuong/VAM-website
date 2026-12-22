import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { auditLogs, partnerLinks } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, jsonError, newId } from '@/lib/api-helpers';

const schema = z.object({
  partner_id: z.string().min(1),
  code: z.string().min(3).max(80).regex(/^[a-z0-9-]+$/),
  label: z.string().min(2).max(200),
  target_url: z.string().min(1).max(500).refine((v) => v.startsWith('/') || v.startsWith('https://'), 'Chỉ cho phép đường dẫn nội bộ hoặc HTTPS.'),
  allowed_params: z.array(z.string()).optional().default(['utm_campaign', 'utm_source']),
});

export async function GET() {
  try {
    await requireRole(['partner_admin', 'operations', 'admin']);
    const items = await db.select().from(partnerLinks).orderBy(desc(partnerLinks.createdAt));
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRole(['partner_admin', 'admin']);
    const body = schema.parse(await req.json());

    const exists = await db.select().from(partnerLinks).where(eq(partnerLinks.code, body.code)).limit(1);
    if (exists[0]) return jsonError(409, 'CODE_EXISTS', 'Mã liên kết đã tồn tại.');

    const id = newId();
    await db.insert(partnerLinks).values({
      id,
      partnerId: body.partner_id,
      code: body.code,
      label: body.label,
      targetUrl: body.target_url,
      allowedParamsJson: body.allowed_params,
      status: 'approved',
    });

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'partner_admin',
      action: 'partner_link.create',
      entityType: 'partner_link',
      entityId: id,
      metadataJson: { code: body.code, target_url: body.target_url },
    });

    return NextResponse.json({ id, code: body.code, redirect_url: `/go/${body.code}` }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
