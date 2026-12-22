'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

interface EntRow {
  id: string;
  courseSlug: string;
  courseTitle: string;
  status: string;
  validFrom: string;
  validTo: string | null;
}

export default function LearnerPortalPage() {
  const [items, setItems] = useState<EntRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/v1/learning/entitlements')
      .then(async (r) => {
        if (!r.ok) throw new Error('Vui lòng đăng nhập để xem khóa học của bạn.');
        return r.json();
      })
      .then((d) => setItems(d.items || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-vam pb-20">
      <Breadcrumb title="Khóa học của tôi" parent={{ href: '/portal', label: 'Portal' }} />
      <h1 className="text-3xl md:text-4xl mb-6">Khóa học của tôi (Entitlements)</h1>

      {loading ? (
        <p className="text-sm">Đang tải…</p>
      ) : error ? (
        <div className="rounded-xl border border-[#e0e5e8] p-8 text-center">
          <p className="m-0 mb-3">{error}</p>
          <Link href="/dang-nhap" className="btn-primary">Đăng nhập</Link>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#cbd5de] p-12 text-center">
          <p className="m-0 mb-4">Bạn chưa được cấp quyền (entitlement) khóa học nào.</p>
          <Link href="/khoa-hoc" className="btn-primary">Khám phá khóa học</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((e) => (
            <article key={e.id} className="rounded-xl border border-[#e0e5e8] p-6">
              <span className={`badge ${e.status === 'active' ? 'badge-success' : 'badge-danger'} mb-2`}>{e.status}</span>
              <h2 className="text-xl mb-1">{e.courseTitle}</h2>
              <p className="text-xs mb-4">
                Hiệu lực tới: {e.validTo ? new Date(e.validTo).toLocaleDateString('vi-VN') : 'Không giới hạn'}
              </p>
              <Link href={`/hoc/${e.courseSlug}/bai-1`} className="btn-primary !min-h-[38px]">Vào phòng học</Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
