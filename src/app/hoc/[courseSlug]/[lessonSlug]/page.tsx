import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { courses, entitlements, lessons } from '@/db/schema';
import { getAuthContext, hasAnyRole } from '@/lib/auth';
import { Breadcrumb } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function LessonRoomPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}) {
  const { courseSlug, lessonSlug } = await params;
  const cRows = await db.select().from(courses).where(eq(courses.slug, courseSlug)).limit(1);
  const course = cRows[0];
  if (!course) notFound();

  const lRows = await db
    .select()
    .from(lessons)
    .where(and(eq(lessons.courseId, course.id), eq(lessons.slug, lessonSlug)))
    .limit(1);
  const lesson = lRows[0];
  if (!lesson) notFound();

  const ctx = await getAuthContext();
  if (!ctx.user) {
    return (
      <div className="container-vam max-w-xl py-20 text-center">
        <span className="badge badge-warn mb-3">Cần đăng nhập</span>
        <h1 className="text-3xl mb-3">Phòng học yêu cầu xác thực</h1>
        <p className="mb-6">Vui lòng đăng nhập để kiểm tra quyền truy cập (entitlement) bài học này.</p>
        <Link href="/dang-nhap" className="btn-primary">Đăng nhập</Link>
      </div>
    );
  }

  const isAdmin = hasAnyRole(ctx.user, ['admin', 'operations']);
  const isInstructor = course.instructorUserId === ctx.user.id;
  let entitled = false;

  if (!isAdmin && !isInstructor) {
    const entRows = await db
      .select()
      .from(entitlements)
      .where(
        and(
          eq(entitlements.userId, ctx.user.id),
          eq(entitlements.courseId, course.id),
          eq(entitlements.status, 'active')
        )
      )
      .limit(1);
    const ent = entRows[0];
    if (ent && (!ent.validTo || ent.validTo.getTime() > Date.now())) {
      entitled = true;
    }
  }

  if (!isAdmin && !isInstructor && !entitled) {
    return (
      <div className="container-vam max-w-xl py-20 text-center">
        <span className="badge badge-danger mb-3">Chưa có quyền học (403)</span>
        <h1 className="text-3xl mb-3">Bạn chưa được cấp entitlement</h1>
        <p className="mb-6">
          Đăng ký khóa học chưa tự mở nội dung bài học. Vui lòng chờ quản trị đào tạo xác nhận và cấp quyền tại mục Admin → Quản trị học tập.
        </p>
        <Link href={`/khoa-hoc/${course.slug}`} className="btn-secondary">Quay lại khóa học</Link>
      </div>
    );
  }

  return (
    <div className="container-vam max-w-4xl pb-20">
      <Breadcrumb title={lesson.title} parent={{ href: `/khoa-hoc/${course.slug}`, label: course.title }} />
      <div className="rounded-xl bg-[#111b25] text-white p-8 mb-8">
        <span className="eyebrow !text-[#efb68d]">Phòng học M2 · Đã xác minh quyền truy cập</span>
        <h1 className="text-white text-3xl md:text-4xl mb-2">{lesson.title}</h1>
        <p className="text-[#c3ccd4] m-0">Thời lượng dự kiến: {lesson.durationMinutes} phút</p>
      </div>
      <div className="rounded-xl border border-[#e0e5e8] bg-white p-8">
        <h2 className="text-2xl mb-3">Nội dung bài học</h2>
        <p className="text-base text-[#172431] whitespace-pre-wrap">{lesson.content}</p>
      </div>
    </div>
  );
}
