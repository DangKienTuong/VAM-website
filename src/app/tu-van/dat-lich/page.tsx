'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

interface Slot {
  starts_at: string;
  ends_at: string;
  available: boolean;
}

function BookingInner() {
  const sp = useSearchParams();
  const expertId = sp.get('expert') || '';
  const serviceId = sp.get('service') || '';

  const [slots, setSlots] = useState<Slot[]>([]);
  const [selected, setSelected] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [held, setHeld] = useState<{ booking_id: string; status: string; hold_expires_at: string } | null>(null);

  useEffect(() => {
    if (!expertId) {
      setLoading(false);
      return;
    }
    fetch(`/api/v1/experts/${expertId}/availability`)
      .then(async (r) => {
        if (!r.ok) throw new Error('Vui lòng đăng nhập để xem khung giờ trống và đặt lịch.');
        return r.json();
      })
      .then((d) => setSlots(d.slots || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [expertId]);

  async function holdSlot() {
    if (!selected || !serviceId) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/v1/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': crypto.randomUUID(),
        },
        body: JSON.stringify({
          service_id: serviceId,
          starts_at: selected,
          timezone: 'Asia/Ho_Chi_Minh',
          note,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || 'Không thể giữ chỗ.');
      setHeld(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi.');
    } finally {
      setBusy(false);
    }
  }

  async function confirmHold() {
    if (!held) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/bookings/${held.booking_id}/confirm`, { method: 'POST' });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || 'Không thể xác nhận.');
      setHeld({ ...held, status: 'confirmed' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-vam max-w-3xl pb-20">
      <Breadcrumb title="Đặt phiên tư vấn (M3)" parent={{ href: '/tu-van/chuyen-gia', label: 'Chuyên gia độc lập' }} />
      <h1 className="text-3xl mb-3">Đặt phiên tư vấn</h1>
      <p className="text-sm mb-6">Giữ chỗ 15 phút (hold) chống trùng mọi khoảng thời gian chồng lấn (interval overlap).</p>

      {error && (
        <div className="rounded-lg border-l-4 border-[#991b1b] bg-[#fee2e2] p-4 text-sm text-[#991b1b] mb-6">
          {error} {error.includes('đăng nhập') && <Link href="/dang-nhap" className="underline font-semibold">Đăng nhập</Link>}
        </div>
      )}

      {held ? (
        <div className="rounded-xl border border-[#e0e5e8] bg-[#f1f4f5] p-8 space-y-4">
          <span className={`badge ${held.status === 'confirmed' ? 'badge-success' : 'badge-warn'}`}>
            Trạng thái: {held.status}
          </span>
          <h2 className="text-2xl">
            {held.status === 'confirmed' ? 'Đã xác nhận lịch hẹn!' : 'Đang giữ chỗ khung giờ'}
          </h2>
          <p className="text-sm m-0">Mã booking: <code>{held.booking_id.slice(0, 8).toUpperCase()}</code></p>
          <div className="flex flex-wrap gap-3">
            {held.status === 'held' && (
              <button type="button" onClick={confirmHold} disabled={busy} className="btn-primary">
                Xác nhận đặt lịch
              </button>
            )}
            <Link href="/portal/lich-hen" className="btn-secondary">Xem lịch tư vấn của tôi</Link>
          </div>
        </div>
      ) : loading ? (
        <p className="text-sm">Đang tải khung giờ…</p>
      ) : !expertId ? (
        <Link href="/tu-van/chuyen-gia" className="btn-primary">Chọn chuyên gia trước</Link>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {slots.map((s) => (
              <button
                key={s.starts_at}
                type="button"
                disabled={!s.available}
                onClick={() => setSelected(s.starts_at)}
                className={`rounded-lg border p-3 text-left text-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  selected === s.starts_at
                    ? 'border-[#c45230] bg-[#f6e6dd] font-semibold'
                    : 'border-[#e0e5e8] bg-white'
                }`}
              >
                <div>{new Date(s.starts_at).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</div>
                <div className="text-sm mt-1">
                  {new Date(s.starts_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' })}
                </div>
                <div className="text-[10px] mt-1">{s.available ? 'Trống' : 'Đã bận'}</div>
              </button>
            ))}
          </div>

          <label className="block">
            <span className="text-xs font-semibold block mb-1">Ghi chú bài toán (tùy chọn)</span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} className="vam-textarea" />
          </label>

          <button type="button" onClick={holdSlot} disabled={!selected || busy} className="btn-primary">
            {busy ? 'Đang giữ chỗ…' : 'Giữ chỗ khung giờ (15 phút)'}
          </button>
        </div>
      )}
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="container-vam py-12 text-sm">Đang tải…</div>}>
      <BookingInner />
    </Suspense>
  );
}
