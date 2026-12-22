'use client';

import { useEffect, useState } from 'react';

interface ReportData {
  partners: Array<{ id: string; code: string; name: string; attributionWindowDays: number; status: string }>;
  links: Array<{ id: string; code: string; label: string; targetUrl: string; status: string }>;
  metrics: { total_clicks: number; total_conversions: number; verified_conversions: number; reversed_conversions: number };
  conversions: Array<{ id: string; externalTransactionId: string; amountMinor: number; currency: string; status: string; source: string; createdAt: string }>;
}

export function AdminPartnersClient({ mode }: { mode: 'partners' | 'conversions' }) {
  const [data, setData] = useState<ReportData | null>(null);
  const [code, setCode] = useState('');
  const [label, setLabel] = useState('');
  const [targetUrl, setTargetUrl] = useState('/giai-phap/dao-tao-doanh-nghiep');

  async function load() {
    const r = await fetch('/api/v1/admin/partners/reports');
    if (r.ok) setData(await r.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function createLink(e: React.FormEvent) {
    e.preventDefault();
    if (!data?.partners[0]) return;
    const r = await fetch('/api/v1/admin/partners/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ partner_id: data.partners[0].id, code, label, target_url: targetUrl }),
    });
    if (r.ok) {
      setCode('');
      setLabel('');
      load();
    } else {
      alert((await r.json()).message || 'Lỗi tạo link');
    }
  }

  if (!data) return <p className="text-sm">Đang tải…</p>;

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">{mode === 'partners' ? 'A08 · Đối tác & Affiliate' : 'A09 · Đối soát chuyển đổi'}</span>
        <h1 className="text-3xl">{mode === 'partners' ? 'Liên kết redirect & tracking' : 'Sổ cái chuyển đổi (Ledger)'}</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#e0e5e8] bg-white p-4"><span className="text-xs text-[#5b6b79]">Clicks</span><strong className="block font-heading text-2xl">{data.metrics.total_clicks}</strong></div>
        <div className="rounded-xl border border-[#e0e5e8] bg-white p-4"><span className="text-xs text-[#5b6b79]">Conversions</span><strong className="block font-heading text-2xl">{data.metrics.total_conversions}</strong></div>
        <div className="rounded-xl border border-[#e0e5e8] bg-white p-4"><span className="text-xs text-[#5b6b79]">Verified</span><strong className="block font-heading text-2xl text-[#166534]">{data.metrics.verified_conversions}</strong></div>
        <div className="rounded-xl border border-[#e0e5e8] bg-white p-4"><span className="text-xs text-[#5b6b79]">Reversed</span><strong className="block font-heading text-2xl text-[#991b1b]">{data.metrics.reversed_conversions}</strong></div>
      </div>

      {mode === 'partners' ? (
        <>
          <form onSubmit={createLink} className="rounded-xl border border-[#e0e5e8] bg-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required placeholder="Mã link (vd: school-campaign)" value={code} onChange={(e) => setCode(e.target.value)} className="vam-input" />
            <input required placeholder="Nhãn mô tả" value={label} onChange={(e) => setLabel(e.target.value)} className="vam-input" />
            <input required placeholder="/giai-phap/..." value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} className="vam-input" />
            <button type="submit" className="btn-primary !min-h-[40px] sm:col-span-3 justify-self-start">Tạo liên kết đối tác</button>
          </form>

          <div className="space-y-3">
            {data.links.map((l) => (
              <div key={l.id} className="rounded-xl border border-[#e0e5e8] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong className="block">{l.label}</strong>
                  <span className="text-xs font-mono text-[#5b6b79]">/go/{l.code} → {l.targetUrl}</span>
                </div>
                <span className="badge badge-success">{l.status}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          {data.conversions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#cbd5de] p-10 text-center text-sm">
              Chưa có giao dịch conversion nào được ghi nhận qua webhook HMAC hoặc CSV import.
            </div>
          ) : (
            data.conversions.map((c) => (
              <div key={c.id} className="rounded-xl border border-[#e0e5e8] bg-white p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <strong className="font-mono">{c.externalTransactionId}</strong>
                  <span className="block text-xs text-[#5b6b79]">{c.source} · {new Date(c.createdAt).toLocaleString('vi-VN')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <strong>{c.amountMinor.toLocaleString('vi-VN')} {c.currency}</strong>
                  <span className={`badge ${c.status === 'verified' || c.status === 'approved' ? 'badge-success' : c.status === 'reversed' ? 'badge-danger' : 'badge-warn'}`}>{c.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
