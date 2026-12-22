import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { programs, services } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';
import { SaveBriefButton } from '@/components/SaveBriefButton';

export const dynamic = 'force-dynamic';

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await db
    .select()
    .from(services)
    .where(and(eq(services.slug, slug), eq(services.status, 'published')))
    .limit(1);
  const s = rows[0];
  if (!s) notFound();

  const relatedPrograms = await db
    .select()
    .from(programs)
    .where(and(eq(programs.serviceSlug, slug), eq(programs.status, 'published')))
    .orderBy(asc(programs.sortOrder));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title={s.title} parent={{ href: '/giai-phap', label: 'Giải pháp' }} />

        {/* M01: Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-6 pb-14 items-start">
          <div className="lg:col-span-7">
            <span className="eyebrow">Giải pháp {s.code} / VAM Group</span>
            <h1 className="mb-4">{s.title}</h1>
            <p className="text-xl text-[#172431] mb-3">{s.line}</p>
            <p>{s.audience}</p>
            <div className="flex flex-wrap items-center gap-3 mt-7">
              <Link href={`/lien-he?service=${encodeURIComponent(s.slug)}`} className="btn-primary">
                Trao đổi giải pháp
              </Link>
              <a href={s.leafletUrl} download className="btn-secondary">
                Tải leaflet PDF
              </a>
              <SaveBriefButton
                item={{ type: 'service', id: s.id, slug: s.slug, title: s.title, version: s.revision }}
              />
            </div>
          </div>

          {/* M02: Common Need Summary */}
          <aside className="lg:col-span-5 rounded-xl bg-[#f1f4f5] border-t-4 border-[#c45230] p-7">
            <span className="eyebrow">Nhu cầu thường gặp</span>
            <p className="text-sm text-[#172431]">{s.need}</p>
            <hr className="border-[#d8e1e8] my-5" />
            <h3 className="text-lg mb-2">Hình thức hợp tác</h3>
            <p className="text-sm m-0">{s.method}</p>
          </aside>
        </section>

        {/* M03: Scope */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-14 border-t border-[#e0e5e8]">
          <div className="lg:col-span-4">
            <span className="eyebrow">Phạm vi triển khai</span>
            <h2>VAM phối hợp như thế nào?</h2>
          </div>
          <div className="lg:col-span-8 divide-y divide-[#e0e5e8]">
            {s.scopeJson.map((item, i) => (
              <article key={item.title} className="grid grid-cols-12 gap-4 py-5 first:pt-0">
                <span className="col-span-2 sm:col-span-1 text-sm font-semibold text-[#c45230]">
                  0{i + 1}
                </span>
                <div className="col-span-10 sm:col-span-11">
                  <h3 className="text-xl mb-1">{item.title}</h3>
                  <p className="text-sm m-0">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* M04 & M05: Deliverables & Metrics */}
        <section className="rounded-xl bg-[#f1f4f5] p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <span className="eyebrow">Đầu ra thống nhất</span>
            <h2 className="mb-3">Những gì đơn vị nhận được.</h2>
            <p className="text-sm text-[#172431] m-0">{s.deliver}</p>
          </div>
          <div>
            <h3 className="text-xl mb-2">Cách theo dõi hiệu quả</h3>
            <p className="text-sm">{s.metrics}</p>
            <h3 className="text-xl mt-5 mb-2">Thông tin cần chuẩn bị</h3>
            <p className="text-sm m-0">
              Mục tiêu ưu tiên, nhóm đối tượng, quy mô, thời gian và nguồn lực hiện có. VAM dùng thông tin này để xây dựng đề xuất phù hợp.
            </p>
          </div>
        </section>

        {/* M06: Related Programs */}
        {relatedPrograms.length > 0 && (
          <section className="py-14">
            <div className="flex items-end justify-between gap-4 mb-7">
              <h2>Khám phá khung chương trình.</h2>
              <Link href="/chuong-trinh" className="vam-link">Xem danh mục</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedPrograms.slice(0, 3).map((p) => (
                <Link
                  key={p.id}
                  href={`/chuong-trinh/${p.slug}`}
                  className="rounded-xl bg-[#f1f4f5] border-t-4 border-[#c45230] p-6 flex flex-col"
                >
                  <span className="eyebrow !text-[10px]">{p.tag}</span>
                  <h3 className="text-xl mb-2">{p.title}</h3>
                  <p className="text-sm flex-1">{p.summary}</p>
                  <span className="vam-link self-start mt-3">Xem chương trình</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* M07: FAQ */}
        <section className="max-w-3xl py-10">
          <h2 className="mb-6">Câu hỏi thường gặp</h2>
          {[
            ['Có thể điều chỉnh phạm vi không?', 'Phạm vi được xác định sau khảo sát và thống nhất trong đề xuất. Các hạng mục bổ sung cần được làm rõ trước triển khai.'],
            ['Chi phí được xác định như thế nào?', 'Chi phí phụ thuộc nội dung, quy mô, nhân sự và thời gian triển khai. VAM lập đề xuất và báo giá theo nhu cầu cụ thể.'],
            ['Có thể hợp tác dài hạn không?', 'Hai bên có thể thống nhất kế hoạch theo giai đoạn, lịch đánh giá và cập nhật hằng năm. Mục tiêu cùng trách nhiệm được thể hiện trong thỏa thuận cụ thể.'],
          ].map(([q, a]) => (
            <details key={q} className="border-b border-[#e0e5e8] py-4">
              <summary className="text-base font-semibold cursor-pointer">{q}</summary>
              <p className="text-sm mt-2 mb-0">{a}</p>
            </details>
          ))}
        </section>
      </div>

      {/* M08: CTA */}
      <CtaBand serviceSlug={s.slug} />
    </>
  );
}
