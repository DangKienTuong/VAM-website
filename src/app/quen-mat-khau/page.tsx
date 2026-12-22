'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(data.message || 'Nếu email tồn tại trong hệ thống, hướng dẫn khôi phục sẽ được gửi tới hộp thư của bạn.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-vam max-w-md pb-20">
      <Breadcrumb title="Khôi phục tài khoản" />
      <div className="rounded-xl border border-[#e0e5e8] bg-white p-8 shadow-sm">
        <span className="eyebrow">Khôi phục mật khẩu</span>
        <h1 className="text-3xl mb-2">Quên mật khẩu?</h1>
        <p className="text-sm mb-6">Nhập email đã đăng ký. Hệ thống không tiết lộ email có tồn tại hay không.</p>

        {message ? (
          <div className="rounded-lg bg-[#f1f4f5] p-4 text-sm text-[#172431]">
            <p className="m-0">{message}</p>
            <Link href="/dang-nhap" className="vam-link mt-3">Quay lại đăng nhập</Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Email</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="vam-input" />
            </label>
            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? 'Đang xử lý…' : 'Gửi yêu cầu khôi phục'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
