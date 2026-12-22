import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { expertProfiles, expertServices } from '@/db/schema';
import { handleApiError, jsonError } from '@/lib/api-helpers';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const rows = await db
      .select()
      .from(expertProfiles)
      .where(and(eq(expertProfiles.slug, slug), eq(expertProfiles.isApproved, true)))
      .limit(1);
    if (!rows[0]) return jsonError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ chuyên gia.');

    const svcs = await db
      .select()
      .from(expertServices)
      .where(and(eq(expertServices.expertId, rows[0].id), eq(expertServices.status, 'active')));

    return NextResponse.json({ expert: rows[0], services: svcs });
  } catch (err) {
    return handleApiError(err);
  }
}
