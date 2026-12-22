'use client';

import { useEffect, useState } from 'react';

interface AdminLead {
  id: string;
  name: string;
  organization: string | null;
  email: string | null;
  phone: string | null;
  serviceCode: string;
  goal: string;
  status: string;
  handoffState: string;
  createdAt: string;
  activeAssignment: { consultantUserId: string; consultantName: string | null; status: string } | null;
}

interface ConsultantRow {
  userId: string;
  displayName: string;
  activeLoad: number;
  maxCapacity: number;
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [consultants, setConsultants] = useState<ConsultantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      const [lr, cr] = await Promise.all([
        fetch('/api/v1/admin/leads'),
        fetch('/api/v1/admin/consultants'),
      ]);
      if (!lr.ok) throw new Error('Không đủ quyền xem hàng chờ lead.');
      const ld = await lr.json();
      const cd = await cr.json();
      setLeads(ld.items || []);
      setConsultants(cd.consultants || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function reassign(leadId: string, consultantId: string) {
    if (!consultantId) return;
    const reason = prompt('Nhập lý do điều phối thủ công:') || 'Điều phối bởi Operations';
    const res = await fetch(`/api/v1/admin/leads/${leadId}/reassign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ consultant_id: consultantId, reason }),
    });
    const d = await res.json();
    if (!res.ok) alert(d.message || 'Lỗi điều phối');
    load();
  }

  return (
    <div>
      <span className="eyebrow">A02 · Hàng chờ & Lead</span>
      <h1 className="text-3xl mb-6">Điều phối yêu cầu tư vấn</h1>
      {error && <p className="text-sm text-[#991b1b]">{error}</p>}

      {loading ? (
        <p className="text-sm">Đang tải…</p>
      ) : leads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#cbd5de] p-10 text-center text-sm">
          Chưa có lead nào trong hệ thống.
        </div>
      ) : (
        <div className="space-y-4">
          {leads.map((l) => (
            <article key={l.id} className="rounded-xl border border-[#e0e5e8] bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-[#5b6b79]">
                    #{l.id.slice(0, 8).toUpperCase()} · {new Date(l.createdAt).toLocaleString('vi-VN')}
                  </div>
                  <h2 className="text-xl mt-0.5">{l.organization || l.name}</h2>
                  <p className="text-xs m-0 mt-1">{l.name} · {l.email || '—'} · {l.phone || '—'} · {l.serviceCode}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="badge badge-info">{l.status}</span>
                  <span className="badge">{l.handoffState}</span>
                </div>
              </div>
              <p className="text-sm m-0 bg-[#f8fafb] p-3 rounded">{l.goal}</p>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-2 border-t border-[#f1f4f5]">
                <span>
                  Phụ trách hiện tại:{' '}
                  <strong>{l.activeAssignment?.consultantName || 'Chưa phân công (queued)'}</strong>
                </span>
                <select
                  className="vam-select !w-auto !min-h-[34px] !py-1 !text-xs"
                  defaultValue=""
                  onChange={(e) => {
                    reassign(l.id, e.target.value);
                    e.target.value = '';
                  }}
                >
                  <option value="">Điều phối lại sang…</option>
                  {consultants.map((c) => (
                    <option key={c.userId} value={c.userId}>
                      {c.displayName} ({c.activeLoad}/{c.maxCapacity})
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
