import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { programs, services } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';
import { SaveBriefButton } from '@/components/SaveBriefButton';

export const dynamic = 'force-dynamic';

export default async function ProgramDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await db
    .select()
    .from(programs)
    .where(and(eq(programs.slug, slug), eq(programs.status, 'published')))
    .limit(1);
  const p = rows[0];
  if (!p) notFound();

  const svcRows = await db.select().from(services).where(eq(services.slug, p.serviceSlug)).limit(1);
  const s = svcRows[0];

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title={p.title} parent={{ href: '/chuong-trinh', label: 'Chương trình' }} />

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-6 pb-14">
          <div className="lg:col-span-7">
            <span className="eyebrow">{p.tag}</span>
            <h1 className="mb-4">{p.title}</h1>
            <p className="text-xl text-[#172431]">{p.summary}</p>
            <div className="flex flex-wrap items-center gap-3 mt-7">
              <Link href={`/lien-he?service=${encodeURIComponent(p.serviceSlug)}`} className="btn-primary">
                Trao đổi thiết kế chương trình
              </Link>
              <SaveBriefButton
                item={{ type: 'program', id: p.id, slug: p.slug, title: p.title, version: p.revision }}
              />
            </div>
          </div>
          <aside className="lg:col-span-5 rounded-xl bg-[#f1f4f5] border-t-4 border-[#c45230] p-7">
            <span className="eyebrow">Dành cho</span>
            <h3 className="text-xl mb-4">{p.audience}</h3>
            <hr className="border-[#d8e1e8] my-4" />
            <p className="text-sm m-0">Khung tham khảo · Điều chỉnh theo bối cảnh · Thực hành và phản hồi</p>
          </aside>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-14 border-t border-[#e0e5e8]">
          <div className="lg:col-span-4">
            <span className="eyebrow">Nội dung dự kiến</span>
            <h2>Học để ứng dụng vào công việc.</h2>
          </div>
          <div className="lg:col-span-8 divide-y divide-[#e0e5e8]">
            {p.modulesJson.map((mod, i) => (
              <div key={mod} className="grid grid-cols-12 gap-4 py-5 first:pt-0">
                <span className="col-span-2 sm:col-span-1 text-sm font-semibold text-[#c45230]">0{i + 1}</span>
                <h3 className="col-span-10 sm:col-span-11 text-xl">{mod}</h3>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-[#f1f4f5] p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <span className="eyebrow">Sản phẩm thực hành</span>
            <h2 className="mb-3">Đầu ra có thể xem xét.</h2>
            <p className="text-sm text-[#172431] m-0">{p.output}</p>
          </div>
          <div>
            <h3 className="text-xl mb-2">Thiết kế và đánh giá</h3>
            <p className="text-sm">
              Hai bên xác định trình độ đầu vào, thời lượng, hình thức trực tiếp hoặc trực tuyến và tiêu chí đánh giá trước khi triển khai.
            </p>
            {s && (
              <div className="flex flex-wrap gap-4 mt-4">
                <a href={s.leafletUrl} download className="vam-link text-sm">Tải leaflet dịch vụ</a>
                <Link href={`/giai-phap/${s.slug}`} className="vam-link text-sm">Xem giải pháp {s.title}</Link>
              </div>
            )}
          </div>
        </section>
      </div>
      <CtaBand serviceSlug={p.serviceSlug} />
    </>
  );
}
