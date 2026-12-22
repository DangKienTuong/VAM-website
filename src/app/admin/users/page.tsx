'use client';

import { useEffect, useState } from 'react';

interface UserRow {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
}

export default function AdminUsersPage() {
  const [items, setItems] = useState<UserRow[]>([]);

  async function load() {
    const r = await fetch('/api/v1/admin/users');
    if (r.ok) setItems((await r.json()).items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function changeRole(userId: string, role: string, action: 'grant' | 'revoke') {
    await fetch('/api/v1/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, role, action }),
    });
    load();
  }

  return (
    <div>
      <span className="eyebrow">A11 · Tài khoản & quyền</span>
      <h1 className="text-3xl mb-6">Quản lý phân quyền server (RBAC)</h1>
      <div className="space-y-3">
        {items.map((u) => (
          <div key={u.id} className="rounded-xl border border-[#e0e5e8] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <strong className="block">{u.fullName}</strong>
              <span className="text-xs text-[#5b6b79]">{u.email}</span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {u.roles.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      if (confirm(`Thu hồi role "${r}" của ${u.email}?`)) changeRole(u.id, r, 'revoke');
                    }}
                    className="badge badge-navy text-[11px] cursor-pointer"
                  >
                    {r} ×
                  </button>
                ))}
              </div>
            </div>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) changeRole(u.id, e.target.value, 'grant');
                e.target.value = '';
              }}
              className="vam-select !w-auto !min-h-[36px] !py-1 !text-xs"
            >
              <option value="">+ Cấp thêm role…</option>
              {['member', 'consultant', 'instructor', 'expert', 'operations', 'content_editor', 'publisher', 'reviewer', 'partner_admin', 'admin'].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
