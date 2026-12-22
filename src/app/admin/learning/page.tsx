'use client';

import { useEffect, useState } from 'react';

interface LearningAdminData {
  courses: Array<{ id: string; title: string }>;
  users: Array<{ id: string; email: string; fullName: string }>;
  enrollments: Array<{ id: string; userId: string; userEmail: string; courseId: string; courseTitle: string; status: string }>;
  entitlements: Array<{ id: string; userEmail: string; courseTitle: string; status: string; validTo: string | null }>;
}

export default function AdminLearningPage() {
  const [data, setData] = useState<LearningAdminData | null>(null);
  const [userId, setUserId] = useState('');
  const [courseId, setCourseId] = useState('');

  async function load() {
    const r = await fetch('/api/v1/admin/learning/entitlements');
    if (r.ok) {
      const d = (await r.json()) as LearningAdminData;
      setData(d);
      if (!userId && d.users[0]) setUserId(d.users[0].id);
      if (!courseId && d.courses[0]) setCourseId(d.courses[0].id);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function grant(uid: string, cid: string) {
    const r = await fetch('/api/v1/admin/learning/entitlements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: uid, course_id: cid, valid_days: 180 }),
    });
    if (r.ok) load();
  }

  if (!data) return <p className="text-sm">Đang tải…</p>;

  return (
    <div className="space-y-8">
      <div>
        <span className="eyebrow">A13 · Quản trị học tập (M2)</span>
        <h1 className="text-3xl">Cấp quyền học tập (Entitlements)</h1>
      </div>

      <div className="rounded-xl border border-[#e0e5e8] bg-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select value={userId} onChange={(e) => setUserId(e.target.value)} className="vam-select">
          {data.users.map((u) => <option key={u.id} value={u.id}>{u.email}</option>)}
        </select>
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="vam-select">
          {data.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <button type="button" onClick={() => grant(userId, courseId)} className="btn-primary !min-h-[42px]">Cấp quyền 180 ngày</button>
      </div>

      <section>
        <h2 className="text-xl mb-3">Yêu cầu đăng ký (Enrollments)</h2>
        <div className="space-y-2">
          {data.enrollments.map((en) => (
            <div key={en.id} className="rounded-lg border border-[#e0e5e8] bg-white p-4 flex items-center justify-between text-sm">
              <div><strong>{en.userEmail}</strong> — {en.courseTitle}</div>
              <button type="button" onClick={() => grant(en.userId, en.courseId)} className="btn-secondary !min-h-[32px] !py-1 !px-3 !text-xs">
                Cấp Entitlement
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl mb-3">Quyền học đang hoạt động ({data.entitlements.length})</h2>
        <div className="space-y-2">
          {data.entitlements.map((et) => (
            <div key={et.id} className="rounded-lg border border-[#e0e5e8] bg-white p-4 flex items-center justify-between text-sm">
              <div><strong>{et.userEmail}</strong> — {et.courseTitle}</div>
              <span className="badge badge-success">{et.status}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
