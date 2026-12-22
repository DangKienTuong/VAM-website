import Link from 'next/link';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { expertProfiles, expertServices } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function MarketplaceExpertsPage() {
  const profiles = await db
    .select()
    .from(expertProfiles)
    .where(and(eq(expertProfiles.isApproved, true), eq(expertProfiles.status, 'active')));
  const svcs = await db.select().from(expertServices).where(eq(expertServices.status, 'active'));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Tìm chuyên gia độc lập (M3)" />
        <div className="max-w-3xl py-6 mb-6">
          <span className="eyebrow">Marketplace Chuyên gia · M3</span>
          <h1 className="mb-4">Tìm chuyên gia tư vấn độc lập.</h1>
          <p className="text-lg">
            Danh mục chuyên gia độc lập đã qua xét duyệt (tách biệt với trang Ban điều hành VAM tại <Link href="/chuyen-gia" className="underline">/chuyen-gia</Link>).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {profiles.map((p) => (
            <article key={p.id} className="rounded-xl border border-[#e0e5e8] bg-white p-7 flex flex-col">
              <div className="flex flex-wrap gap-1.5 mb-3">
                {(p.domainsJson || []).map((d) => (
                  <span key={d} className="badge text-[10px]">{d}</span>
                ))}
              </div>
              <h2 className="text-2xl mb-1">{p.displayName}</h2>
              <p className="text-sm font-medium text-[#c45230] m-0 mb-2">{p.headline}</p>
              <p className="text-sm flex-1">{p.bio}</p>
              <div className="text-xs text-[#5b6b79] mb-4">
                {svcs.filter((s) => s.expertId === p.id).length} gói tư vấn đang mở
              </div>
              <Link href={`/tu-van/chuyen-gia/${p.slug}`} className="btn-primary self-start !min-h-[40px]">
                Xem hồ sơ & đặt lịch
              </Link>
            </article>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
