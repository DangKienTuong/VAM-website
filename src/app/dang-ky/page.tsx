'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, organization, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Chưa tạo được tài khoản.');
      router.push('/portal');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-vam max-w-md pb-20">
      <Breadcrumb title="Tạo tài khoản" />
      <div className="rounded-xl border border-[#e0e5e8] bg-white p-8 shadow-sm">
        <span className="eyebrow">Đăng ký thành viên</span>
        <h1 className="text-3xl mb-2">Tạo tài khoản</h1>
        <p className="text-sm mb-6">Tài khoản mới nhận quyền <code>member</code>. Quyền nghề nghiệp chỉ được cấp sau khi duyệt hồ sơ.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Họ và tên *</span>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="vam-input" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Email *</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="vam-input" />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Đơn vị</span>
              <input value={organization} onChange={(e) => setOrganization(e.target.value)} className="vam-input" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Điện thoại</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="vam-input" />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Mật khẩu (tối thiểu 6 ký tự) *</span>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="vam-input" />
          </label>
          {error && <p role="alert" className="text-sm text-[#991b1b] m-0">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Đang tạo…' : 'Tạo tài khoản'}
          </button>
        </form>

        <div className="text-xs mt-5 text-[#5b6b79] text-center">
          Đã có tài khoản? <Link href="/dang-nhap" className="underline">Đăng nhập</Link>
        </div>
      </div>
    </div>
  );
}
