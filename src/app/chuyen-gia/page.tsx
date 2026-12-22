import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function TeamExpertsPage() {
  const members = await db
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.status, 'published'))
    .orderBy(asc(teamMembers.sortOrder));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Đội ngũ chuyên môn" />
        <div className="max-w-3xl py-6 mb-6">
          <span className="eyebrow">Ban điều hành & Đội ngũ VAM</span>
          <h1 className="mb-4">Đúng chuyên môn cho từng phạm vi.</h1>
          <p className="text-lg">
            Hồ sơ Ban điều hành và đội ngũ VAM giúp đối tác hiểu ai sẽ trực tiếp tham gia tư vấn, giảng dạy hoặc triển khai. (Tách biệt với danh mục chuyên gia độc lập M3.)
          </p>
        </div>

        <div className="divide-y divide-[#e0e5e8] border-t border-[#e0e5e8]">
          {members.map((m) => (
            <article key={m.id} className="grid grid-cols-1 md:grid-cols-12 gap-6 py-10">
              <div className="md:col-span-2">
                <div className="h-24 w-24 rounded-full bg-[#edf3f5] border border-[#dce2e8] grid place-items-center font-heading text-2xl font-bold text-[#173b4d]">
                  {m.initials}
                </div>
              </div>
              <div className="md:col-span-10">
                <h2 className="text-3xl mb-1">{m.fullName}</h2>
                <span className="eyebrow !mb-3">{m.roleTitle}</span>
                <p className="text-base text-[#172431] max-w-3xl mt-0">{m.bio}</p>
                {m.scopeNote && <p className="text-sm max-w-3xl">{m.scopeNote}</p>}
                <div className="flex flex-wrap gap-5 mt-4">
                  <Link href="/lien-he" className="vam-link text-sm">
                    Trao đổi chương trình
                  </Link>
                  {m.relatedServiceSlug && (
                    <Link href={`/giai-phap/${m.relatedServiceSlug}`} className="vam-link text-sm">
                      Xem giải pháp liên quan
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-xl bg-[#f7f5ef] border border-[#e0e5e8] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg">Bạn tìm chuyên gia tư vấn độc lập theo phiên?</h3>
            <p className="text-sm m-0">Xem danh mục chuyên gia Marketplace (M3) tách biệt với đội ngũ điều hành VAM.</p>
          </div>
          <Link href="/tu-van/chuyen-gia" className="btn-secondary whitespace-nowrap">
            Xem Marketplace (M3)
          </Link>
        </div>
      </div>
      <CtaBand />
    </>
  );
}
