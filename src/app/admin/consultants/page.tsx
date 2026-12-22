'use client';

import { useEffect, useState } from 'react';

interface ConsultantRow {
  userId: string;
  displayName: string;
  maxCapacity: number;
  activeLoad: number;
  isAvailable: boolean;
  lastAssignedAt: string | null;
}

export default function AdminConsultantsPage() {
  const [items, setItems] = useState<ConsultantRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch('/api/v1/admin/consultants');
    if (res.ok) {
      const d = await res.json();
      setItems(d.consultants || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function update(userId: string, patch: { isAvailable?: boolean; maxCapacity?: number }) {
    await fetch(`/api/v1/admin/consultants/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    load();
  }

  return (
    <div>
      <span className="eyebrow">A04 · Pool & chia lượt (Round-Robin)</span>
      <h1 className="text-3xl mb-6">Cấu hình tư vấn viên & capacity</h1>

      {loading ? (
        <p className="text-sm">Đang tải…</p>
      ) : (
        <div className="space-y-4">
          {items.map((c) => (
            <div key={c.userId} className="rounded-xl border border-[#e0e5e8] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl">{c.displayName}</h2>
                <p className="text-xs m-0 mt-1">
                  Đang phụ trách: <strong>{c.activeLoad} / {c.maxCapacity}</strong> · Lần nhận gần nhất:{' '}
                  {c.lastAssignedAt ? new Date(c.lastAssignedAt).toLocaleString('vi-VN') : 'Chưa từng nhận'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => update(c.userId, { isAvailable: !c.isAvailable })}
                  className={`badge cursor-pointer ${c.isAvailable ? 'badge-success' : 'badge-danger'}`}
                >
                  {c.isAvailable ? 'Đang trực (Available)' : 'Tạm nghỉ'}
                </button>
                <label className="text-xs flex items-center gap-2">
                  <span>Max:</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    defaultValue={c.maxCapacity}
                    onBlur={(e) => update(c.userId, { maxCapacity: Number(e.target.value) })}
                    className="vam-input !w-20 !min-h-[34px] !py-1 !text-xs"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
