'use client';

import { useEffect, useState } from 'react';

interface AppRow {
  id: string;
  applicantName?: string;
  applicantEmail?: string;
  type: string;
  expertise: string;
  experience: string;
  status: string;
  reviewReason: string | null;
}

export default function AdminApplicationsPage() {
  const [items, setItems] = useState<AppRow[]>([]);

  async function load() {
    const r = await fetch('/api/v1/applications');
    if (r.ok) setItems((await r.json()).items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function review(id: string, decision: 'approved' | 'needs_changes' | 'rejected') {
    const reason = prompt(`Nhập lý do/nhận xét cho quyết định (${decision}):`);
    if (!reason) return;
    const r = await fetch(`/api/v1/admin/applications/${id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, reason }),
    });
    if (!r.ok) alert((await r.json()).message || 'Lỗi duyệt hồ sơ');
    load();
  }

  return (
    <div>
      <span className="eyebrow">A10 · Duyệt hồ sơ chuyên môn</span>
      <h1 className="text-3xl mb-6">Xét duyệt Giảng viên & Chuyên gia</h1>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#cbd5de] p-10 text-center text-sm">
          Chưa có hồ sơ nào cần xét duyệt.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <article key={a.id} className="rounded-xl border border-[#e0e5e8] bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="badge badge-navy text-[10px] mr-2">{a.type}</span>
                  <strong>{a.applicantName || a.id.slice(0, 8)}</strong>
                  <span className="text-xs text-[#5b6b79] ml-2">{a.applicantEmail}</span>
                </div>
                <span className={`badge ${a.status === 'approved' ? 'badge-success' : a.status === 'rejected' ? 'badge-danger' : 'badge-warn'}`}>
                  {a.status}
                </span>
              </div>
              <div className="text-sm font-medium">{a.expertise}</div>
              <p className="text-sm m-0">{a.experience}</p>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#f1f4f5]">
                <button type="button" onClick={() => review(a.id, 'approved')} className="btn-primary !min-h-[34px] !py-1 !px-3 !text-xs">Duyệt & cấp role</button>
                <button type="button" onClick={() => review(a.id, 'needs_changes')} className="btn-secondary !min-h-[34px] !py-1 !px-3 !text-xs">Yêu cầu bổ sung</button>
                <button type="button" onClick={() => review(a.id, 'rejected')} className="btn-secondary !min-h-[34px] !py-1 !px-3 !text-xs">Từ chối</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
