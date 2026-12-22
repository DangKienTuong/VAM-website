import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { courses, lessons } from '@/db/schema';
import { Breadcrumb } from '@/components/PageBits';
import { EnrollButton } from '@/components/EnrollButton';

export const dynamic = 'force-dynamic';

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
  const c = rows[0];
  if (!c) notFound();

  const lessonList = await db.select().from(lessons).where(eq(lessons.courseId, c.id)).orderBy(asc(lessons.sortOrder));

  return (
    <div className="container-vam max-w-4xl pb-20">
      <Breadcrumb title={c.title} parent={{ href: '/khoa-hoc', label: 'Khóa học' }} />
      <header className="py-6 border-b border-[#e0e5e8] mb-8">
        <span className="eyebrow">{c.tag}</span>
        <h1 className="mb-3">{c.title}</h1>
        <p className="text-lg text-[#172431]">{c.description}</p>
        <p className="text-sm mb-6">{c.durationLabel} · Giảng viên: {c.instructorName}</p>
        <EnrollButton courseId={c.id} courseSlug={c.slug} firstLessonSlug={lessonList[0]?.slug} />
      </header>

      <h2 className="text-2xl mb-4">Danh sách bài học</h2>
      <div className="space-y-3">
        {lessonList.map((l) => (
          <div key={l.id} className="rounded-xl border border-[#e0e5e8] p-5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg">{l.title}</h3>
              <p className="text-xs m-0 mt-1">{l.summary} · {l.durationMinutes} phút</p>
            </div>
            <Link href={`/hoc/${c.slug}/${l.slug}`} className="btn-secondary !min-h-[38px] !py-1.5 !text-xs whitespace-nowrap">
              Mở bài học
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
