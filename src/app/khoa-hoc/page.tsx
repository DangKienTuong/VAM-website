import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { courses } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function CoursesPage() {
  const items = await db.select().from(courses).where(eq(courses.status, 'published')).orderBy(desc(courses.createdAt));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Khóa học e-learning (M2)" />
        <div className="max-w-3xl py-6 mb-6">
          <span className="eyebrow">VAM Learning · M2</span>
          <h1 className="mb-4">Khóa học trực tuyến & thực hành.</h1>
          <p className="text-lg">
            Đăng ký (enrollment) không tự động cấp quyền học tập (entitlement). Quản trị đào tạo xác nhận và cấp quyền truy cập bài học.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((c) => (
            <article key={c.id} className="rounded-xl border border-[#e0e5e8] bg-white p-6 flex flex-col">
              <span className="eyebrow !text-[10px]">{c.tag}</span>
              <h2 className="text-2xl mb-2">{c.title}</h2>
              <p className="text-sm flex-1">{c.summary}</p>
              <div className="text-xs text-[#5b6b79] mb-4">{c.durationLabel} · {c.instructorName}</div>
              <Link href={`/khoa-hoc/${c.slug}`} className="btn-primary !min-h-[40px]">Xem khóa học</Link>
            </article>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
