'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

interface BookingRow {
  id: string;
  serviceTitle: string;
  expertName: string;
  customerName: string;
  startsAt: string;
  endsAt: string;
  status: string;
  paymentState: string;
  cancelReason: string | null;
}

export function BookingsListClient({ title }: { title: string }) {
  const [items, setItems] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      const r = await fetch('/api/v1/bookings');
      if (!r.ok) throw new Error('Vui lòng đăng nhập để xem lịch tư vấn.');
      const d = await r.json();
      setItems(d.items || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function confirm(id: string) {
    const r = await fetch(`/api/v1/bookings/${id}/confirm`, { method: 'POST' });
    if (!r.ok) {
      const d = await r.json();
      alert(d.message || 'Không xác nhận được.');
    }
    load();
  }

  async function cancel(id: string) {
    const reason = prompt('Nhập lý do hủy lịch:');
    if (!reason) return;
    const r = await fetch(`/api/v1/bookings/${id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    if (!r.ok) {
      const d = await r.json();
      alert(d.message || 'Không hủy được.');
    }
    load();
  }

  return (
    <div className="container-vam pb-20">
      <Breadcrumb title={title} parent={{ href: '/portal', label: 'Portal' }} />
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <h1 className="text-3xl md:text-4xl">{title}</h1>
        <Link href="/tu-van/chuyen-gia" className="btn-primary !min-h-[40px]">Đặt phiên mới</Link>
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
          <p className="m-0">Chưa có lịch hẹn nào.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((b) => (
            <article key={b.id} className="rounded-xl border border-[#e0e5e8] bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-[#5b6b79] mb-1">
                  #{b.id.slice(0, 8).toUpperCase()} · {new Date(b.startsAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
                </div>
                <h2 className="text-xl mb-1">{b.serviceTitle}</h2>
                <p className="text-sm m-0">Chuyên gia: {b.expertName} · Khách hàng: {b.customerName}</p>
                {b.cancelReason && <p className="text-xs text-[#991b1b] m-0 mt-1">Lý do hủy: {b.cancelReason}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`badge ${b.status === 'confirmed' ? 'badge-success' : b.status === 'cancelled' || b.status === 'expired' ? 'badge-danger' : 'badge-warn'}`}>
                  {b.status}
                </span>
                {b.status === 'held' && (
                  <button type="button" onClick={() => confirm(b.id)} className="btn-primary !min-h-[34px] !py-1 !px-3 !text-xs">
                    Xác nhận
                  </button>
                )}
                {['held', 'confirmed'].includes(b.status) && (
                  <button type="button" onClick={() => cancel(b.id)} className="btn-secondary !min-h-[34px] !py-1 !px-3 !text-xs">
                    Hủy
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
