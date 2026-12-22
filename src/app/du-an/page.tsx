import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { activities } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function ActivitiesPage() {
  const actList = await db.select().from(activities).where(eq(activities.status, 'published')).orderBy(asc(activities.sortOrder));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Hoạt động và hợp tác" />
        <div className="max-w-3xl py-6 mb-8">
          <span className="eyebrow">Kinh nghiệm trong hồ sơ VAM</span>
          <h1 className="mb-4">Hoạt động đào tạo và hợp tác.</h1>
          <p className="text-lg">
            Tìm hiểu bối cảnh, phạm vi và tư liệu của từng hoạt động. Kết quả được mô tả theo bằng chứng có trong hồ sơ.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {actList.map((c) => (
            <Link key={c.id} href={`/du-an/${c.slug}`} className="rounded-xl overflow-hidden bg-[#f1f4f5] group">
              <img src={c.imageUrl} alt={c.title} className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="p-6">
                <span className="eyebrow !text-[10px]">{c.category}</span>
                <h2 className="text-xl mb-2">{c.title}</h2>
                <p className="text-sm m-0">{c.context}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
