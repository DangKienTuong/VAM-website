'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

interface AppRow {
  id: string;
  type: string;
  expertise: string;
  experience: string;
  status: string;
  reviewReason: string | null;
  createdAt: string;
}

export default function MyApplicationsPage() {
  const [items, setItems] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/v1/applications')
      .then(async (r) => {
        if (!r.ok) throw new Error('Vui lòng đăng nhập để xem hồ sơ đã đăng ký.');
        return r.json();
      })
      .then((d) => setItems(d.items || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-vam pb-20">
      <Breadcrumb title="Hồ sơ đã đăng ký" parent={{ href: '/portal', label: 'Portal' }} />
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="eyebrow">Hồ sơ cá nhân (private)</span>
          <h1 className="text-3xl md:text-4xl">Hồ sơ giảng viên & chuyên gia</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/dang-ky-giang-day" className="btn-secondary !min-h-[40px]">Đăng ký giảng dạy</Link>
          <Link href="/dang-ky-chuyen-gia" className="btn-primary !min-h-[40px]">Đăng ký chuyên gia</Link>
        </div>
      </div>

      {loading ? (
        <p className="text-sm">Đang tải…</p>
      ) : error ? (
        <div className="rounded-xl border border-[#e0e5e8] p-8 text-center">
          <p className="m-0 mb-3">{error}</p>
          <Link href="/dang-nhap" className="btn-primary">Đăng nhập</Link>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#cbd5de] p-12 text-center">
          <p className="m-0">Bạn chưa nộp hồ sơ nào.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <article key={a.id} className="rounded-xl border border-[#e0e5e8] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="badge badge-navy text-[11px]">{a.type}</span>
                <span className={`badge ${a.status === 'approved' ? 'badge-success' : a.status === 'rejected' ? 'badge-danger' : 'badge-warn'}`}>
                  {a.status}
                </span>
              </div>
              <h2 className="text-xl mb-1">{a.expertise}</h2>
              <p className="text-sm m-0">{a.experience}</p>
              {a.reviewReason && (
                <div className="mt-3 rounded-lg bg-[#f1f4f5] p-3 text-xs text-[#172431]">
                  <strong>Phản hồi duyệt:</strong> {a.reviewReason}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
