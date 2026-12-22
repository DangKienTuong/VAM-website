import Link from 'next/link';
import { getAuthContext, hasAnyRole } from '@/lib/auth';

const NAV = [
  ['/admin', 'Tổng quan vận hành'],
  ['/admin/leads', 'Hàng chờ & lead'],
  ['/admin/consultants', 'Pool & chia lượt'],
  ['/admin/knowledge', 'Tri thức AI'],
  ['/admin/podcast', 'Quản trị Podcast'],
  ['/admin/partners', 'Đối tác & affiliate'],
  ['/admin/conversions', 'Đối soát chuyển đổi'],
  ['/admin/applications', 'Duyệt hồ sơ chuyên môn'],
  ['/admin/users', 'Tài khoản & quyền'],
  ['/admin/audit', 'Nhật ký & hàng lỗi'],
  ['/admin/learning', 'Quản trị học tập (M2)'],
  ['/admin/bookings', 'Điều phối lịch hẹn (M3)'],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getAuthContext();
  const allowed = hasAnyRole(ctx.user, [
    'admin',
    'operations',
    'reviewer',
    'publisher',
    'content_editor',
    'partner_admin',
  ]);

  if (!allowed) {
    return (
      <div className="container-vam max-w-xl py-20 text-center">
        <span className="badge badge-danger mb-3">Yêu cầu quyền quản trị (401/403)</span>
        <h1 className="text-3xl mb-3">Khu vực vận hành nội bộ</h1>
        <p className="mb-6">
          Vui lòng đăng nhập bằng tài khoản có quyền vận hành/quản trị (ví dụ demo: <code>admin@vamgroup.vn</code> / <code>Vam@2026</code>).
        </p>
        <Link href="/dang-nhap" className="btn-primary">Đăng nhập quản trị</Link>
      </div>
    );
  }

  return (
    <div className="container-vam py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <aside className="lg:col-span-3">
        <div className="rounded-xl bg-[#111b25] text-white p-5 sticky top-24">
          <span className="eyebrow !text-[#efb68d] !mb-2">VAM Admin Console</span>
          <p className="text-xs text-[#c3ccd4] m-0 mb-4">{ctx.user?.email}</p>
          <nav className="flex flex-col gap-1 text-sm">
            {NAV.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="rounded px-3 py-2 text-[#e1e7ec] hover:bg-white/10 hover:text-white transition"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </aside>
      <div className="lg:col-span-9 min-w-0">{children}</div>
    </div>
  );
}
