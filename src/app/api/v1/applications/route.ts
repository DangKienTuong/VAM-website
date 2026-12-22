import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { applications, users } from '@/db/schema';
import { hasAnyRole, requireAuth } from '@/lib/auth';
import { handleApiError, newId } from '@/lib/api-helpers';

const createSchema = z.object({
  type: z.enum(['instructor', 'expert']),
  expertise: z.string().min(3, 'Vui lòng mô tả lĩnh vực chuyên môn').max(255),
  experience: z.string().min(10, 'Vui lòng mô tả kinh nghiệm thực tế').max(5000),
  portfolio_url: z.string().url().optional().nullable().or(z.literal('')),
  asset_ids: z.array(z.string()).optional().default([]),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const isReviewer = hasAnyRole(user, ['reviewer', 'operations', 'admin']);

    const rows = isReviewer
      ? await db
          .select({
            id: applications.id,
            userId: applications.userId,
            applicantName: users.fullName,
            applicantEmail: users.email,
            type: applications.type,
            expertise: applications.expertise,
            experience: applications.experience,
            portfolioUrl: applications.portfolioUrl,
            status: applications.status,
            reviewReason: applications.reviewReason,
            submittedAt: applications.submittedAt,
            reviewedAt: applications.reviewedAt,
            createdAt: applications.createdAt,
          })
          .from(applications)
          .innerJoin(users, eq(applications.userId, users.id))
          .orderBy(desc(applications.createdAt))
      : await db
          .select({
            id: applications.id,
            userId: applications.userId,
            type: applications.type,
            expertise: applications.expertise,
            experience: applications.experience,
            portfolioUrl: applications.portfolioUrl,
            status: applications.status,
            reviewReason: applications.reviewReason,
            submittedAt: applications.submittedAt,
            reviewedAt: applications.reviewedAt,
            createdAt: applications.createdAt,
          })
          .from(applications)
          .where(eq(applications.userId, user.id))
          .orderBy(desc(applications.createdAt));

    return NextResponse.json({ items: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = createSchema.parse(await req.json());
    const id = newId();

    await db.insert(applications).values({
      id,
      userId: user.id,
      type: body.type,
      expertise: body.expertise.trim(),
      experience: body.experience.trim(),
      portfolioUrl: body.portfolio_url || null,
      assetIdsJson: body.asset_ids,
      status: 'draft',
    });

    return NextResponse.json({ id, status: 'draft' }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
