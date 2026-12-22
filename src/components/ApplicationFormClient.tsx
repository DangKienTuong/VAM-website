'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Breadcrumb } from '@/components/PageBits';

export function ApplicationFormClient({ type }: { type: 'instructor' | 'expert' }) {
  const [expertise, setExpertise] = useState('');
  const [experience, setExperience] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [doneId, setDoneId] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const createRes = await fetch('/api/v1/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          expertise,
          experience,
          portfolio_url: portfolioUrl || null,
          asset_ids: [],
        }),
      });
      const created = await createRes.json();
      if (!createRes.ok) {
        if (createRes.status === 401) throw new Error('Vui lòng đăng nhập tài khoản trước khi nộp hồ sơ.');
        throw new Error(created.message || 'Chưa tạo được hồ sơ.');
      }

      const subRes = await fetch(`/api/v1/applications/${created.id}/submit`, { method: 'POST' });
      const submitted = await subRes.json();
      if (!subRes.ok) throw new Error(submitted.message || 'Chưa nộp được hồ sơ.');
      setDoneId(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-vam max-w-2xl pb-20">
      <Breadcrumb title={type === 'instructor' ? 'Đăng ký giảng dạy' : 'Đăng ký chuyên gia tư vấn'} />
      <div className="mb-8">
        <span className="eyebrow">Hợp tác chuyên môn</span>
        <h1 className="text-3xl md:text-4xl mb-3">
          {type === 'instructor' ? 'Đăng ký giảng dạy cùng VAM' : 'Đăng ký chuyên gia tư vấn độc lập'}
        </h1>
        <p className="text-sm m-0">
          Hồ sơ ở chế độ riêng tư (private). Sau khi reviewer phê duyệt, hệ thống mới cấp vai trò{' '}
          <code>{type}</code> (không tự cấp quyền khi nộp đơn và tách biệt với tư vấn viên nội bộ).
        </p>
      </div>

      {doneId ? (
        <div className="rounded-xl bg-[#f1f4f5] border border-[#e0e5e8] p-8">
          <span className="badge badge-success mb-3">Đã nộp hồ sơ</span>
          <h2 className="text-2xl mb-2">Hồ sơ đã được chuyển tới hội đồng xét duyệt.</h2>
          <p className="text-sm">Mã hồ sơ: <code className="font-mono">{doneId.slice(0, 8).toUpperCase()}</code></p>
          <Link href="/portal/ho-so" className="btn-primary mt-3">Theo dõi hồ sơ của tôi</Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="rounded-xl border border-[#e0e5e8] bg-white p-7 space-y-4">
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Lĩnh vực chuyên môn *</span>
            <input
              required
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
              placeholder={type === 'instructor' ? 'VD: Digital Marketing, Kỹ năng CSKH, Quản lý tuyến đầu' : 'VD: Chiến lược tăng trưởng, CRM, Vận hành Sales'}
              className="vam-input"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Kinh nghiệm thực tế & dự án tiêu biểu *</span>
            <textarea
              required
              minLength={10}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="vam-textarea"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Liên kết Portfolio / LinkedIn (tùy chọn)</span>
            <input type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://" className="vam-input" />
          </label>
          {error && (
            <div className="text-sm text-[#991b1b]">
              {error}{' '}
              {error.includes('đăng nhập') && <Link href="/dang-nhap" className="underline font-semibold">Đăng nhập ngay</Link>}
            </div>
          )}
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? 'Đang nộp hồ sơ…' : 'Nộp hồ sơ xét duyệt'}
          </button>
        </form>
      )}
    </div>
  );
}
