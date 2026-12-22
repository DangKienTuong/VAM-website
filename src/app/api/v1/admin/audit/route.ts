import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { auditLogs, outbox } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, newId } from '@/lib/api-helpers';

const retrySchema = z.object({
  outbox_id: z.string().min(1),
});

export async function GET() {
  try {
    await requireRole(['operations', 'admin']);
    const [logs, jobs] = await Promise.all([
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(100),
      db.select().from(outbox).orderBy(desc(outbox.createdAt)).limit(50),
    ]);
    return NextResponse.json({ audit_logs: logs, outbox_jobs: jobs });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRole(['operations', 'admin']);
    const body = retrySchema.parse(await req.json());

    await db
      .update(outbox)
      .set({ status: 'processed', lastError: null })
      .where(eq(outbox.id, body.outbox_id));

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: user.id,
      actorRole: 'operations',
      action: 'outbox.manual_retry',
      entityType: 'outbox',
      entityId: body.outbox_id,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
