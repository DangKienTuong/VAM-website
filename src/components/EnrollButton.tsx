'use client';

import Link from 'next/link';
import { useState } from 'react';

export function EnrollButton({ courseId, firstLessonSlug, courseSlug }: { courseId: string; firstLessonSlug?: string; courseSlug: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function enroll() {
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const res = await fetch('/api/v1/learning/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course_id: courseId }),
      });
      const d = await res.json();
      if (!res.ok) {
        if (res.status === 401) throw new Error('Vui lòng đăng nhập trước khi đăng ký khóa học.');
        throw new Error(d.message || 'Không gửi được đăng ký.');
      }
      setMsg('Đã ghi nhận yêu cầu đăng ký (enrollment). Vui lòng chờ Admin cấp quyền học tập (entitlement).');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Lỗi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={enroll} disabled={busy} className="btn-primary">
          {busy ? 'Đang gửi…' : 'Đăng ký khóa học'}
        </button>
        {firstLessonSlug && (
          <Link href={`/hoc/${courseSlug}/${firstLessonSlug}`} className="btn-secondary">
            Vào phòng học
          </Link>
        )}
      </div>
      {msg && <p className="text-xs text-[#166534] m-0">{msg}</p>}
      {err && <p className="text-xs text-[#991b1b] m-0">{err} {err.includes('đăng nhập') && <Link href="/dang-nhap" className="underline">Đăng nhập</Link>}</p>}
    </div>
  );
}
