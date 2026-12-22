import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { programs } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';
import { SaveBriefButton } from '@/components/SaveBriefButton';

export const dynamic = 'force-dynamic';

export default async function ProgramsCataloguePage() {
  const prgList = await db
    .select()
    .from(programs)
    .where(eq(programs.status, 'published'))
    .orderBy(asc(programs.sortOrder));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Chương trình đào tạo" />
        <div className="max-w-3xl py-6 mb-6">
          <span className="eyebrow">VAM / Phát triển năng lực</span>
          <h1 className="mb-4">Chọn năng lực cần phát triển.</h1>
          <p className="text-lg">
            Các khung chương trình đề xuất giúp đơn vị định hình nhu cầu. Đề cương, thời lượng và hình thức được thiết kế sau khảo sát.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {prgList.map((p) => (
            <article
              key={p.id}
              className="rounded-xl border border-[#e0e5e8] overflow-hidden bg-white flex flex-col"
            >
              <Link href={`/chuong-trinh/${p.slug}`} className="block h-44 overflow-hidden bg-[#f1f4f5]">
                <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
              </Link>
              <div className="p-6 flex-1 flex flex-col">
                <span className="eyebrow !text-[10px] !mb-2">{p.tag}</span>
                <h2 className="text-2xl mb-2">{p.title}</h2>
                <p className="text-sm flex-1">{p.summary}</p>
                <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-[#e0e5e8]">
                  <Link href={`/chuong-trinh/${p.slug}`} className="vam-link text-sm">
                    Xem khung chương trình
                  </Link>
                  <SaveBriefButton
                    label="Lưu"
                    item={{ type: 'program', id: p.id, slug: p.slug, title: p.title, version: p.revision }}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
