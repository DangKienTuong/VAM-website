import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { activities } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function ActivityDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await db.select().from(activities).where(and(eq(activities.slug, slug), eq(activities.status, 'published'))).limit(1);
  const c = rows[0];
  if (!c) notFound();

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title={c.title} parent={{ href: '/du-an', label: 'Hoạt động' }} />
        <div className="max-w-3xl py-6">
          <span className="eyebrow">{c.category}</span>
          <h1 className="mb-4">{c.title}</h1>
          <p className="text-lg">{c.context}</p>
        </div>

        <img src={c.imageUrl} alt={c.title} className="w-full max-h-[460px] object-cover rounded-xl bg-[#f1f4f5]" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-14">
          <h2 className="lg:col-span-4">Bối cảnh và phần việc.</h2>
          <div className="lg:col-span-8 space-y-5">
            <p className="text-base text-[#172431] mt-0">{c.work}</p>
            <div>
              <h3 className="text-xl mb-1">Bằng chứng trong hồ sơ</h3>
              <p className="text-sm m-0">{c.evidence}</p>
            </div>
            <div>
              <h3 className="text-xl mb-1">Ứng dụng cho chương trình mới</h3>
              <p className="text-sm m-0">
                Mỗi hoạt động cần điều chỉnh theo mục tiêu, nhóm người tham gia và điều kiện của đơn vị. Khảo sát giúp xác định nội dung và cách đánh giá phù hợp.
              </p>
            </div>
            <Link href={`/giai-phap/${c.serviceSlug}`} className="vam-link">
              Khám phá giải pháp liên quan
            </Link>
          </div>
        </div>
      </div>
      <CtaBand serviceSlug={c.serviceSlug} />
    </>
  );
}
