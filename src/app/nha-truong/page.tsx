import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { services } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function SchoolAudiencePage() {
  const all = await db.select().from(services).where(eq(services.status, 'published')).orderBy(asc(services.sortOrder));
  const chosen = all.filter((s) => ['dao-tao-sinh-vien', 'hop-tac-tuyen-sinh'].includes(s.slug));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Dành cho nhà trường" />
        <div className="max-w-3xl py-6 mb-8">
          <span className="eyebrow">VAM / Education Partnerships</span>
          <h1 className="mb-4">Kết nối học tập với cơ hội phát triển.</h1>
          <p className="text-lg">
            Phối hợp xây dựng chương trình kỹ năng, kết nối nhu cầu doanh nghiệp và hỗ trợ hoạt động tuyển sinh theo phạm vi thống nhất.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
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
            <h2 className="mb-3">Đồng thiết kế cùng nhà trường.</h2>
            <p className="text-sm">
              Làm rõ nhóm sinh viên, mục tiêu chương trình, lịch học và trách nhiệm phối hợp trước khi lập kế hoạch.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {['Khảo sát mục tiêu và người học', 'Thiết kế chương trình và kế hoạch', 'Thống nhất phối hợp triển khai', 'Đánh giá và cập nhật hằng năm'].map((t, i) => (
              <div key={t}>
                <span className="text-xs font-bold text-[#c45230]">0{i + 1}</span>
                <h3 className="text-lg mt-1">{t}</h3>
              </div>
            ))}
          </div>
        </section>

        <div className="rounded-lg border-l-4 border-[#c45230] bg-[#f1f4f5] p-5 text-sm text-[#5b6b79] mt-6">
          MOU xác lập định hướng hợp tác; chương trình cụ thể được làm rõ trong kế hoạch và thỏa thuận triển khai.
        </div>
      </div>
      <CtaBand />
    </>
  );
}
