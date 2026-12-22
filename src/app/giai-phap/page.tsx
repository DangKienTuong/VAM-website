import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { services } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function SolutionsPage() {
  const svcList = await db
    .select()
    .from(services)
    .where(eq(services.status, 'published'))
    .orderBy(asc(services.sortOrder));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Giải pháp" />
        <div className="max-w-3xl py-6">
          <span className="eyebrow">Hệ sinh thái VAM</span>
          <h1 className="mb-4">Năm hướng hợp tác từ nhu cầu của đơn vị.</h1>
          <p className="text-lg">
            Doanh nghiệp có thể bắt đầu từ đào tạo, nhân sự hoặc tư vấn triển khai. Nhà trường có thể lựa chọn chương trình sinh viên và phát triển tuyển sinh.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-y border-[#e0e5e8] py-8 mb-10">
          <div>
            <h2 className="text-2xl mb-2">Cho doanh nghiệp</h2>
            <p className="text-sm m-0">Đào tạo đội ngũ, bổ sung nhân lực và cụ thể hóa kế hoạch kinh doanh.</p>
          </div>
          <div>
            <h2 className="text-2xl mb-2">Cho nhà trường</h2>
            <p className="text-sm m-0">Kỹ năng nghề nghiệp, kết nối doanh nghiệp và hỗ trợ hành trình tuyển sinh.</p>
          </div>
        </div>

        <div className="divide-y divide-[#e0e5e8] border-y border-[#e0e5e8]">
          {svcList.map((s) => (
            <Link
              key={s.id}
              href={`/giai-phap/${s.slug}`}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 py-7 items-center group"
            >
              <span className="md:col-span-1 text-sm font-semibold text-[#c45230]">{s.code}</span>
              <div className="md:col-span-9">
                <h3 className="text-2xl group-hover:text-[#c45230] transition">{s.title}</h3>
                <p className="text-sm m-0 mt-1">{s.line}</p>
              </div>
              <span className="md:col-span-2 md:text-right text-sm font-semibold underline">
                Khám phá
              </span>
            </Link>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
