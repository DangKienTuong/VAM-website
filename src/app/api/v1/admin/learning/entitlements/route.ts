import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { auditLogs, courses, enrollments, entitlements, users } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { handleApiError, newId } from '@/lib/api-helpers';

const grantSchema = z.object({
  user_id: z.string().min(1),
  course_id: z.string().min(1),
  valid_days: z.number().int().min(1).max(730).optional().default(180),
});

export async function GET() {
  try {
    await requireRole(['operations', 'admin']);
    const [courseList, enrollmentList, entitlementList, userList] = await Promise.all([
      db.select().from(courses),
      db
        .select({
          id: enrollments.id,
          userId: enrollments.userId,
          userEmail: users.email,
          userName: users.fullName,
          courseId: enrollments.courseId,
          courseTitle: courses.title,
          status: enrollments.status,
          createdAt: enrollments.createdAt,
        })
        .from(enrollments)
        .innerJoin(users, eq(enrollments.userId, users.id))
        .innerJoin(courses, eq(enrollments.courseId, courses.id))
        .orderBy(desc(enrollments.createdAt)),
      db
        .select({
          id: entitlements.id,
          userId: entitlements.userId,
          userEmail: users.email,
          courseId: entitlements.courseId,
          courseTitle: courses.title,
          status: entitlements.status,
          validFrom: entitlements.validFrom,
          validTo: entitlements.validTo,
        })
        .from(entitlements)
        .innerJoin(users, eq(entitlements.userId, users.id))
        .innerJoin(courses, eq(entitlements.courseId, courses.id))
        .orderBy(desc(entitlements.createdAt)),
      db.select({ id: users.id, email: users.email, fullName: users.fullName }).from(users),
    ]);

    return NextResponse.json({
      courses: courseList,
      enrollments: enrollmentList,
      entitlements: entitlementList,
      users: userList,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireRole(['operations', 'admin']);
    const body = grantSchema.parse(await req.json());
    const id = newId();
    const validTo = new Date(Date.now() + body.valid_days * 24 * 60 * 60 * 1000);

    await db.insert(entitlements).values({
      id,
      userId: body.user_id,
      courseId: body.course_id,
      status: 'active',
      validFrom: new Date(),
      validTo,
      source: 'manual_grant',
      approvedBy: admin.id,
    });

    await db.insert(auditLogs).values({
      id: newId(),
      actorUserId: admin.id,
      actorRole: 'admin',
      action: 'entitlement.grant',
      entityType: 'entitlement',
      entityId: id,
      metadataJson: { user_id: body.user_id, course_id: body.course_id, valid_days: body.valid_days },
    });

    return NextResponse.json({ id, status: 'active', valid_to: validTo.toISOString() }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
