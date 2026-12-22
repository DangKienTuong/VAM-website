import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { services } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function BusinessAudiencePage() {
  const all = await db.select().from(services).where(eq(services.status, 'published')).orderBy(asc(services.sortOrder));
  const chosen = all.filter((s) => ['dao-tao-doanh-nghiep', 'cung-ung-nhan-su', 'tu-van-va-trien-khai'].includes(s.slug));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Dành cho doanh nghiệp" />
        <div className="max-w-3xl py-6 mb-8">
          <span className="eyebrow">VAM / Business Solutions</span>
          <h1 className="mb-4">Phát triển con người. Củng cố năng lực thực thi.</h1>
          <p className="text-lg">
            Kết hợp đào tạo, tư vấn và nguồn lực nhân sự theo mục tiêu kinh doanh và điều kiện vận hành của đơn vị.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {chosen.map((s) => (
            <Link key={s.id} href={`/giai-phap/${s.slug}`} className="rounded-xl bg-[#f1f4f5] border-t-4 border-[#c45230] p-7 flex flex-col">
              <span className="eyebrow !text-[10px]">Giải pháp {s.code}</span>
              <h2 className="text-2xl mb-2">{s.title}</h2>
              <p className="text-sm flex-1">{s.line}</p>
              <span className="vam-link self-start mt-4">Khám phá</span>
            </Link>
          ))}
        </div>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 py-10 border-t border-[#e0e5e8]">
          <div>
            <h2 className="mb-3">Khi đào tạo cần đi cùng nguồn lực.</h2>
            <p className="text-sm">
              Với nhu cầu bổ sung đội ngũ, phạm vi có thể kết nối đánh giá yêu cầu vị trí, chuẩn bị năng lực và hỗ trợ tiếp nhận nhân sự.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {['Xác định vị trí và yêu cầu công việc', 'Đánh giá nguồn ứng viên phù hợp', 'Chuẩn bị kỹ năng theo phạm vi', 'Phối hợp tiếp nhận và rà soát'].map((t, i) => (
              <div key={t}>
                <span className="text-xs font-bold text-[#c45230]">0{i + 1}</span>
                <h3 className="text-lg mt-1">{t}</h3>
              </div>
            ))}
          </div>
        </section>

        <div className="rounded-lg border-l-4 border-[#c45230] bg-[#f1f4f5] p-5 text-sm text-[#5b6b79] mt-6">
          Số lượng, tiến độ, trách nhiệm quản lý và tiêu chí nhân sự được xác định trong đề xuất cụ thể; không mặc định cam kết cung ứng.
        </div>
      </div>
      <CtaBand />
    </>
  );
}
