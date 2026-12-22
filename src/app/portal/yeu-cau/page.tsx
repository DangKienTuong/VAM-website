'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

interface LeadRow {
  id: string;
  organization: string | null;
  serviceCode: string;
  audience: string;
  timeline: string;
  status: string;
  handoffState: string;
  briefItemsJson: Array<{ title: string }>;
  createdAt: string;
}

export default function MyRequestsPage() {
  const [items, setItems] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/leads')
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-vam pb-20">
      <Breadcrumb title="Yêu cầu của tôi" parent={{ href: '/portal', label: 'Portal' }} />
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="eyebrow">Theo dõi yêu cầu</span>
          <h1 className="text-3xl md:text-4xl">Yêu cầu tư vấn của tôi</h1>
        </div>
        <Link href="/lien-he" className="btn-primary !min-h-[42px]">Gửi yêu cầu mới</Link>
      </div>

      {loading ? (
        <p className="text-sm">Đang tải…</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#cbd5de] p-12 text-center">
          <p className="m-0 mb-4">Chưa có yêu cầu tư vấn nào gắn với phiên hoặc tài khoản hiện tại.</p>
          <Link href="/lien-he" className="btn-primary">Bắt đầu trao đổi</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((l) => (
            <article key={l.id} className="rounded-xl border border-[#e0e5e8] bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-[#5b6b79] mb-1">
                  #{l.id.slice(0, 8).toUpperCase()} · {new Date(l.createdAt).toLocaleString('vi-VN')}
                </div>
                <h2 className="text-xl mb-1">{l.organization || 'Yêu cầu cá nhân'} — {l.serviceCode}</h2>
                <p className="text-sm m-0">{l.audience} · {l.timeline}</p>
                {l.briefItemsJson?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {l.briefItemsJson.map((b, i) => (
                      <span key={i} className="badge text-[10px]">{b.title}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="badge badge-info">status: {l.status}</span>
                <span className="badge">handoff: {l.handoffState}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
