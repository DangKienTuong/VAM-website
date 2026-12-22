import Link from 'next/link';
import { count } from 'drizzle-orm';
import { db } from '@/db';
import {
  applications,
  bookings,
  consultantProfiles,
  leads,
  outbox,
  partnerClicks,
  partnerConversions,
  podcastEpisodes,
} from '@/db/schema';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [
    leadCnt,
    consCnt,
    appCnt,
    epCnt,
    clickCnt,
    convCnt,
    outboxCnt,
    bookingCnt,
  ] = await Promise.all([
    db.select({ c: count() }).from(leads),
    db.select({ c: count() }).from(consultantProfiles),
    db.select({ c: count() }).from(applications),
    db.select({ c: count() }).from(podcastEpisodes),
    db.select({ c: count() }).from(partnerClicks),
    db.select({ c: count() }).from(partnerConversions),
    db.select({ c: count() }).from(outbox),
    db.select({ c: count() }).from(bookings),
  ]);

  const cards = [
    { label: 'Tổng Lead', value: leadCnt[0]?.c || 0, href: '/admin/leads' },
    { label: 'Tư vấn viên Pool', value: consCnt[0]?.c || 0, href: '/admin/consultants' },
    { label: 'Hồ sơ chuyên môn', value: appCnt[0]?.c || 0, href: '/admin/applications' },
    { label: 'Tập Podcast', value: epCnt[0]?.c || 0, href: '/admin/podcast' },
    { label: 'Partner Clicks', value: clickCnt[0]?.c || 0, href: '/admin/partners' },
    { label: 'Conversions', value: convCnt[0]?.c || 0, href: '/admin/conversions' },
    { label: 'Outbox Jobs', value: outboxCnt[0]?.c || 0, href: '/admin/audit' },
    { label: 'Booking M3', value: bookingCnt[0]?.c || 0, href: '/admin/bookings' },
  ];

  return (
    <div>
      <span className="eyebrow">A01 · Tổng quan vận hành</span>
      <h1 className="text-3xl mb-6">Bảng điều khiển VAM Group</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-xl border border-[#e0e5e8] bg-white p-5 hover:border-[#c45230] transition">
            <span className="text-xs text-[#5b6b79] block">{c.label}</span>
            <strong className="font-heading text-3xl text-[#172431] mt-1 block">{c.value}</strong>
          </Link>
        ))}
      </div>

      <div className="rounded-xl bg-[#f1f4f5] p-6 text-sm">
        <strong>Trạng thái kết nối MySQL:</strong> Dữ liệu đang đọc trực tiếp từ cơ sở dữ liệu <code>vamgroup_vam</code> thông qua Drizzle ORM. Mọi thao tác phân công, đối soát và duyệt hồ sơ đều ghi nhận Audit Log.
      </div>
    </div>
  );
}
