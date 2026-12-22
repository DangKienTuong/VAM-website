'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

interface UserInfo {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
}

export default function PortalPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    await fetch('/api/v1/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  if (loading) {
    return <div className="container-vam py-16 text-sm text-[#5b6b79]">Đang tải không gian cá nhân…</div>;
  }

  if (!user) {
    return (
      <div className="container-vam max-w-xl py-20 text-center">
        <h1 className="text-3xl mb-3">Vui lòng đăng nhập</h1>
        <p className="mb-6">Đăng nhập để xem yêu cầu tư vấn, hồ sơ nghề nghiệp, khóa học và lịch hẹn của bạn.</p>
        <div className="flex justify-center gap-3">
          <Link href="/dang-nhap" className="btn-primary">Đăng nhập</Link>
          <Link href="/portal/yeu-cau" className="btn-secondary">Xem yêu cầu khách (phiên hiện tại)</Link>
        </div>
      </div>
    );
  }

  const isStaff = user.roles.some((r) => ['admin', 'operations', 'reviewer', 'publisher', 'content_editor', 'partner_admin'].includes(r));
  const isConsultant = user.roles.includes('consultant') || isStaff;
  const isInstructor = user.roles.includes('instructor') || user.roles.includes('admin');
  const isExpert = user.roles.includes('expert') || user.roles.includes('admin');

  return (
    <div className="container-vam pb-20">
      <Breadcrumb title="Không gian cá nhân" />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 py-4 mb-8 border-b border-[#e0e5e8]">
        <div>
          <span className="eyebrow">Portal / {user.email}</span>
          <h1 className="text-3xl md:text-4xl">Xin chào, {user.fullName}</h1>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {user.roles.map((r) => (
              <span key={r} className="badge badge-navy text-[11px]">{r}</span>
            ))}
          </div>
        </div>
        <button type="button" onClick={logout} className="btn-secondary !min-h-[40px]">
          Đăng xuất
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <Link href="/portal/yeu-cau" className="rounded-xl border border-[#e0e5e8] p-6 hover:border-[#c45230] transition">
          <span className="eyebrow !text-[10px]">M1 · Cá nhân</span>
          <h2 className="text-xl mb-1">Yêu cầu tư vấn của tôi</h2>
          <p className="text-sm m-0">Theo dõi trạng thái xử lý và phân công tư vấn viên.</p>
        </Link>

        <Link href="/portal/ho-so" className="rounded-xl border border-[#e0e5e8] p-6 hover:border-[#c45230] transition">
          <span className="eyebrow !text-[10px]">M1 · Ứng tuyển</span>
          <h2 className="text-xl mb-1">Hồ sơ giảng viên / chuyên gia</h2>
          <p className="text-sm m-0">Xem tiến độ duyệt hồ sơ và bổ sung thông tin.</p>
        </Link>

        {isConsultant && (
          <Link href="/portal/consultant" className="rounded-xl border border-[#173b4d] bg-[#edf3f5] p-6 hover:border-[#c45230] transition">
            <span className="eyebrow !text-[10px]">M1 · Tư vấn nội bộ</span>
            <h2 className="text-xl mb-1">Lead được phân công</h2>
            <p className="text-sm m-0">Nhận/từ chối lead, cập nhật trạng thái chăm sóc và ghi chú.</p>
          </Link>
        )}

        <Link href="/portal/hoc-vien" className="rounded-xl border border-[#e0e5e8] p-6 hover:border-[#c45230] transition">
          <span className="eyebrow !text-[10px]">M2 · E-learning</span>
          <h2 className="text-xl mb-1">Khóa học của tôi</h2>
          <p className="text-sm m-0">Kiểm tra quyền học tập (entitlement) và vào phòng học.</p>
        </Link>

        {isInstructor && (
          <Link href="/portal/giang-vien" className="rounded-xl border border-[#e0e5e8] p-6 hover:border-[#c45230] transition">
            <span className="eyebrow !text-[10px]">M2 · Giảng viên</span>
            <h2 className="text-xl mb-1">Không gian giảng viên</h2>
            <p className="text-sm m-0">Quản lý lớp học được phân công.</p>
          </Link>
        )}

        <Link href="/portal/lich-hen" className="rounded-xl border border-[#e0e5e8] p-6 hover:border-[#c45230] transition">
          <span className="eyebrow !text-[10px]">M3 · Marketplace</span>
          <h2 className="text-xl mb-1">Lịch tư vấn của tôi</h2>
          <p className="text-sm m-0">Xem phiên giữ chỗ, xác nhận hoặc hủy lịch hẹn.</p>
        </Link>

        {isExpert && (
          <Link href="/portal/chuyen-gia" className="rounded-xl border border-[#e0e5e8] p-6 hover:border-[#c45230] transition">
            <span className="eyebrow !text-[10px]">M3 · Chuyên gia</span>
            <h2 className="text-xl mb-1">Vận hành chuyên gia</h2>
            <p className="text-sm m-0">Theo dõi các phiên tư vấn đặt với bạn.</p>
          </Link>
        )}

        {isStaff && (
          <Link href="/admin" className="rounded-xl bg-[#111b25] text-white p-6 hover:bg-[#173b4d] transition">
            <span className="eyebrow !text-[#efb68d] !text-[10px]">Quản trị</span>
            <h2 className="text-xl text-white mb-1">Trung tâm vận hành Admin</h2>
            <p className="text-sm text-[#c3ccd4] m-0">Điều phối lead, pool, tri thức AI, Podcast, đối tác & duyệt hồ sơ.</p>
          </Link>
        )}
      </div>
    </div>
  );
}
