import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { auditLogs, knowledgeSources } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, newId } from '@/lib/api-helpers';

const createSchema = z.object({
  title: z.string().min(3).max(255),
  category: z.string().min(2).max(80),
  publicUrl: z.string().min(1).max(255),
  content: z.string().min(10).max(5000),
  keywords: z.string().max(1000).optional().default(''),
});

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['draft', 'published', 'archived']),
});

export async function GET() {
  try {
    await requireRole(['content_editor', 'publisher', 'operations', 'admin']);
    const items = await db.select().from(knowledgeSources).orderBy(desc(knowledgeSources.updatedAt));
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRole(['content_editor', 'publisher', 'admin']);
    const body = createSchema.parse(await req.json());
    const id = newId();

    await db.insert(knowledgeSources).values({
      id,
      title: body.title,
      category: body.category,
      publicUrl: body.publicUrl,
      content: body.content,
      keywords: body.keywords || body.title,
      status: 'draft',
      version: 1,
    });

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'content_editor',
      action: 'knowledge.create_draft',
      entityType: 'knowledge_source',
      entityId: id,
    });

    return NextResponse.json({ id, status: 'draft' }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireRole(['publisher', 'admin']);
    const body = patchSchema.parse(await req.json());

    await db
      .update(knowledgeSources)
      .set({
        status: body.status,
        approvedBy: body.status === 'published' ? user.id : undefined,
      })
      .where(eq(knowledgeSources.id, body.id));

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'publisher',
      action: `knowledge.${body.status}`,
      entityType: 'knowledge_source',
      entityId: body.id,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
