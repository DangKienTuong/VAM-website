'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Đăng nhập chưa thành công.');
      if (data.user?.roles?.some((r: string) => ['admin', 'operations'].includes(r))) {
        router.push('/admin');
      } else {
        router.push('/portal');
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-vam max-w-md pb-20">
      <Breadcrumb title="Đăng nhập" />
      <div className="rounded-xl border border-[#e0e5e8] bg-white p-8 shadow-sm">
        <span className="eyebrow">Tài khoản VAM</span>
        <h1 className="text-3xl mb-2">Đăng nhập</h1>
        <p className="text-sm mb-6">Một tài khoản thống nhất cho học viên, ứng viên, tư vấn viên và quản trị viên.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="vam-input" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Mật khẩu</span>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="vam-input" />
          </label>
          {error && <p role="alert" className="text-sm text-[#991b1b] m-0">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
        </form>

        <div className="flex justify-between text-xs mt-5 text-[#5b6b79]">
          <Link href="/dang-ky" className="underline">Tạo tài khoản mới</Link>
          <Link href="/quen-mat-khau" className="underline">Quên mật khẩu?</Link>
        </div>

        <div className="mt-6 pt-5 border-t border-[#e0e5e8] text-[11px] text-[#5b6b79] space-y-1">
          <strong className="block text-[#172431]">Tài khoản demo (mật khẩu: Vam@2026):</strong>
          <div>Admin/Ops: <code>admin@vamgroup.vn</code></div>
          <div>Consultant 1: <code>consultant1@vamgroup.vn</code></div>
          <div>Consultant 2: <code>consultant2@vamgroup.vn</code></div>
          <div>Học viên/Khách: <code>learner@vamgroup.vn</code></div>
          <div>Chuyên gia M3: <code>expert@vamgroup.vn</code></div>
        </div>
      </div>
    </div>
  );
}
