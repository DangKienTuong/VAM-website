'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

interface AssignedLead {
  assignmentId: string;
  assignmentStatus: string;
  leadId: string;
  name: string;
  email: string | null;
  phone: string | null;
  organization: string | null;
  serviceCode: string;
  goal: string;
  summary: string | null;
  status: string;
  handoffState: string;
  createdAt: string;
}

export default function ConsultantLeadsPage() {
  const [items, setItems] = useState<AssignedLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/consultant/leads');
      if (!res.ok) throw new Error('Bạn cần đăng nhập bằng tài khoản tư vấn viên nội bộ (consultant).');
      const data = await res.json();
      setItems(data.items || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function accept(assignmentId: string) {
    setBusyId(assignmentId);
    setError('');
    try {
      const res = await fetch(`/api/v1/assignments/${assignmentId}/accept`, { method: 'POST' });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || 'Không thể nhận lead.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi.');
    } finally {
      setBusyId('');
    }
  }

  async function decline(assignmentId: string) {
    const reason = prompt('Nhập lý do từ chối / chuyển lượt:');
    if (!reason) return;
    setBusyId(assignmentId);
    try {
      const res = await fetch(`/api/v1/assignments/${assignmentId}/decline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || 'Không thể từ chối lead.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi.');
    } finally {
      setBusyId('');
    }
  }

  async function updateStatus(leadId: string, status: 'contacted' | 'qualified' | 'won' | 'lost') {
    let outcome_reason: string | undefined;
    if (status === 'won' || status === 'lost') {
      const input = prompt(`Nhập lý do kết thúc (${status}):`);
      if (!input) return;
      outcome_reason = input;
    }
    setBusyId(leadId);
    try {
      const res = await fetch(`/api/v1/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, outcome_reason }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || 'Không cập nhật được trạng thái.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="container-vam pb-20">
      <Breadcrumb title="Lead được phân công" parent={{ href: '/portal', label: 'Portal' }} />
      <div className="mb-8">
        <span className="eyebrow">Tư vấn viên nội bộ (Consultant)</span>
        <h1 className="text-3xl md:text-4xl">Lead đang được phân công cho bạn</h1>
      </div>

      {error && <div className="rounded-lg border-l-4 border-[#991b1b] bg-[#fee2e2] p-4 text-sm text-[#991b1b] mb-6">{error}</div>}

      {loading ? (
        <p className="text-sm">Đang tải danh sách…</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#cbd5de] p-12 text-center">
          <p className="m-0 mb-3">Hiện chưa có lead nào đang được phân công cho bạn.</p>
          <Link href="/lien-he" className="vam-link">Gửi một lead thử từ trang Liên hệ</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {items.map((l) => (
            <article key={l.assignmentId} className="rounded-xl border border-[#e0e5e8] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-mono text-[#5b6b79]">
                    #{l.leadId.slice(0, 8).toUpperCase()} · {new Date(l.createdAt).toLocaleString('vi-VN')}
                  </span>
                  <h2 className="text-2xl mt-1">{l.organization || l.name}</h2>
                  <p className="text-sm m-0 mt-1">
                    <strong>{l.name}</strong> · {l.email || '—'} · {l.phone || '—'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="badge badge-info">Lead: {l.status}</span>
                  <span className={`badge ${l.assignmentStatus === 'accepted' ? 'badge-success' : 'badge-warn'}`}>
                    Lượt: {l.assignmentStatus}
                  </span>
                </div>
              </div>

              <div className="rounded-lg bg-[#f8fafb] border border-[#e0e5e8] p-4 text-sm space-y-1">
                <div><strong>Dịch vụ:</strong> {l.serviceCode}</div>
                <div><strong>Mục tiêu:</strong> {l.goal}</div>
                {l.summary && <div className="text-xs text-[#5b6b79] pt-1">{l.summary}</div>}
              </div>

              <div className="flex flex-wrap gap-2">
                {l.assignmentStatus === 'offered' && (
                  <>
                    <button
                      type="button"
                      disabled={busyId === l.assignmentId}
                      onClick={() => accept(l.assignmentId)}
                      className="btn-primary !min-h-[38px] !py-1.5 !px-4 !text-xs"
                    >
                      Nhận xử lý (Accept)
                    </button>
                    <button
                      type="button"
                      disabled={busyId === l.assignmentId}
                      onClick={() => decline(l.assignmentId)}
                      className="btn-secondary !min-h-[38px] !py-1.5 !px-4 !text-xs"
                    >
                      Từ chối / chuyển lượt
                    </button>
                  </>
                )}

                {l.assignmentStatus === 'accepted' && (
                  <>
                    {(['contacted', 'qualified', 'won', 'lost'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={busyId === l.leadId}
                        onClick={() => updateStatus(l.leadId, st)}
                        className="btn-secondary !min-h-[38px] !py-1.5 !px-3 !text-xs"
                      >
                        Đánh dấu {st}
                      </button>
                    ))}
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
