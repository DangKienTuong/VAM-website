import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { applications } from '@/db/schema';
import { requireAuth } from '@/lib/auth';
import { handleApiError, jsonError } from '@/lib/api-helpers';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    const rows = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
    const app = rows[0];
    if (!app) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ.');
    if (app.userId !== user.id) return jsonError(403, 'FORBIDDEN', 'Bạn chỉ có thể nộp hồ sơ của mình.');
    if (!['draft', 'needs_changes'].includes(app.status)) {
      return jsonError(409, 'INVALID_STATE', `Không thể nộp hồ sơ đang ở trạng thái ${app.status}.`);
    }

    await db
      .update(applications)
      .set({ status: 'submitted', submittedAt: new Date() })
      .where(eq(applications.id, id));

    return NextResponse.json({ status: 'submitted' });
  } catch (err) {
    return handleApiError(err);
  }
}
