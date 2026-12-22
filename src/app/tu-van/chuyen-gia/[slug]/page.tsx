import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { expertProfiles, expertServices } from '@/db/schema';
import { Breadcrumb } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function MarketplaceExpertDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await db
    .select()
    .from(expertProfiles)
    .where(and(eq(expertProfiles.slug, slug), eq(expertProfiles.isApproved, true)))
    .limit(1);
  const exp = rows[0];
  if (!exp) notFound();

  const svcs = await db
    .select()
    .from(expertServices)
    .where(and(eq(expertServices.expertId, exp.id), eq(expertServices.status, 'active')));

  return (
    <div className="container-vam max-w-4xl pb-20">
      <Breadcrumb title={exp.displayName} parent={{ href: '/tu-van/chuyen-gia', label: 'Chuyên gia độc lập' }} />
      <header className="py-6 border-b border-[#e0e5e8] mb-8">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {(exp.domainsJson || []).map((d) => (
            <span key={d} className="badge text-[10px]">{d}</span>
          ))}
        </div>
        <h1 className="mb-2">{exp.displayName}</h1>
        <p className="text-lg text-[#c45230] font-medium m-0 mb-3">{exp.headline}</p>
        <p className="text-sm text-[#172431] m-0">{exp.bio}</p>
      </header>

      <h2 className="text-2xl mb-4">Gói phiên tư vấn</h2>
      <div className="space-y-4">
        {svcs.map((s) => (
          <div key={s.id} className="rounded-xl border border-[#e0e5e8] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl mb-1">{s.title}</h3>
              <p className="text-sm m-0 mb-1">{s.description}</p>
              <span className="text-xs text-[#5b6b79]">{s.durationMinutes} phút · {s.feeNote}</span>
            </div>
            <Link
              href={`/tu-van/dat-lich?expert=${exp.id}&service=${s.id}`}
              className="btn-primary whitespace-nowrap !min-h-[42px]"
            >
              Chọn khung giờ
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
