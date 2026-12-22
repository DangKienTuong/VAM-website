'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { useBrief } from './BriefProvider';

const SERVICE_OPTIONS = [
  { slug: 'dao-tao-doanh-nghiep', title: 'Đào tạo doanh nghiệp' },
  { slug: 'dao-tao-sinh-vien', title: 'Đào tạo sinh viên' },
  { slug: 'cung-ung-nhan-su', title: 'Cung ứng nhân sự' },
  { slug: 'hop-tac-tuyen-sinh', title: 'Hợp tác phát triển tuyển sinh' },
  { slug: 'tu-van-va-trien-khai', title: 'Tư vấn chiến lược và triển khai' },
  { slug: 'chua-xac-dinh', title: 'Chưa xác định' },
];

export function LeadInquiryForm({
  initialServiceSlug,
  conversationId,
  referralCode,
}: {
  initialServiceSlug?: string;
  conversationId?: string;
  referralCode?: string;
}) {
  const { items: briefItems, removeItem, clearBrief } = useBrief();
  const [step, setStep] = useState(1);
  const [audience, setAudience] = useState('Doanh nghiệp');
  const [serviceCode, setServiceCode] = useState(
    SERVICE_OPTIONS.some((s) => s.slug === initialServiceSlug)
      ? (initialServiceSlug as string)
      : 'dao-tao-doanh-nghiep'
  );
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState('');
  const [timeline, setTimeline] = useState('Trong 1–3 tháng');
  const [consent, setConsent] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ lead_id: string; status: string; handoff_state: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError('');

    if (!email.trim() && !phone.trim()) {
      setError('Vui lòng nhập ít nhất email hoặc số điện thoại liên hệ.');
      return;
    }
    if (!consent) {
      setError('Vui lòng xác nhận đồng ý với thông báo quyền riêng tư.');
      return;
    }

    const key = idempotencyKey || crypto.randomUUID();
    if (!idempotencyKey) setIdempotencyKey(key);
    setBusy(true);

    try {
      const res = await fetch('/api/v1/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': key,
        },
        body: JSON.stringify({
          conversation_id: conversationId || null,
          name,
          email: email.trim() || null,
          phone: phone.trim() || null,
          organization,
          audience,
          service_code: serviceCode,
          goal,
          timeline,
          consent: { accepted: true, notice_version: 'v2.1-2026-12' },
          source: {
            page: '/lien-he',
            referral_code: referralCode || null,
          },
          context: {
            source_page_id: 'P27',
            source_path: '/lien-he',
            brief_items: briefItems.map((b) => ({
              type: b.type,
              id: b.id,
              slug: b.slug,
              version: b.version || 1,
            })),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Chưa lưu được yêu cầu. Vui lòng thử lại.');
      }
      setResult(data);
      clearBrief();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi kết nối. Dữ liệu đã nhập vẫn được giữ nguyên.');
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-xl bg-[#f1f4f5] border border-[#dce2e8] p-8" role="status">
        <span className="eyebrow">Đã ghi nhận yêu cầu</span>
        <h2 className="text-3xl mb-3">Cảm ơn sự tin tưởng và chia sẻ.</h2>
        <p className="text-[#172431]">
          Yêu cầu của bạn đã được lưu vào hệ thống VAM MySQL và đưa vào hàng đợi điều phối tư vấn viên.
        </p>
        <div className="rounded-lg bg-white border border-[#e0e5e8] p-4 my-5 text-sm space-y-1">
          <div>Mã yêu cầu: <strong className="font-mono">{result.lead_id.slice(0, 8).toUpperCase()}</strong></div>
          <div>Trạng thái tiếp nhận: <span className="badge badge-info">{result.status}</span></div>
          <div>Điều phối: <span className="badge">{result.handoff_state}</span></div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/portal/yeu-cau" className="btn-primary">
            Theo dõi yêu cầu của tôi
          </Link>
          <Link href="/" className="btn-secondary">
            Quay về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-[#f1f4f5] border border-[#e0e5e8] p-6 md:p-8">
      <div className="flex gap-6 border-b border-[#d8e1e8] pb-3 mb-6 text-xs font-semibold">
        <span className={step === 1 ? 'text-[#c45230]' : 'text-[#5b6b79]'}>01 Chọn nhu cầu</span>
        <span className={step === 2 ? 'text-[#c45230]' : 'text-[#5b6b79]'}>02 Thông tin tư vấn</span>
      </div>

      {briefItems.length > 0 && (
        <div className="mb-6 rounded-lg bg-white border border-[#e0e5e8] p-4">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#c45230] mb-2">
            Brief đã lưu sẽ được gửi kèm ({briefItems.length})
          </span>
          <div className="flex flex-wrap gap-2">
            {briefItems.map((b) => (
              <span key={`${b.type}:${b.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#f6e6dd] px-3 py-1 text-xs font-medium text-[#172431]">
                {b.title}
                <button
                  type="button"
                  onClick={() => removeItem(b.type, b.slug)}
                  className="text-[#991b1b] font-bold cursor-pointer"
                  aria-label={`Bỏ ${b.title}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {step === 1 ? (
        <div className="space-y-5">
          <h2 className="text-2xl">Đâu là ưu tiên cần cùng giải quyết?</h2>
          <label className="block">
            <span className="text-xs font-semibold block mb-1.5">Nhóm đơn vị</span>
            <select value={audience} onChange={(e) => setAudience(e.target.value)} className="vam-select">
              <option>Doanh nghiệp</option>
              <option>Nhà trường</option>
              <option>Tổ chức khác</option>
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SERVICE_OPTIONS.map((opt) => {
              const selected = serviceCode === opt.slug;
              return (
                <button
                  key={opt.slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setServiceCode(opt.slug)}
                  className={`flex items-center justify-between gap-2 rounded-lg border p-4 text-left text-sm font-medium min-h-[64px] cursor-pointer ${
                    selected
                      ? 'border-[#c45230] bg-white ring-1 ring-[#c45230] text-[#172431]'
                      : 'border-[#d8e1e8] bg-white text-[#172431] hover:border-[#172431]'
                  }`}
                >
                  <span>{opt.title}</span>
                  {selected && <Check size={16} className="text-[#c45230] shrink-0" />}
                </button>
              );
            })}
          </div>

          <button type="button" onClick={() => setStep(2)} className="btn-primary">
            Tiếp tục
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl">Chia sẻ thêm về nhu cầu.</h2>
            <button type="button" onClick={() => setStep(1)} className="text-xs underline text-[#c45230] cursor-pointer">
              Thay đổi nhu cầu
            </button>
          </div>
          <p className="text-xs m-0">
            <strong>{audience}</strong> · {SERVICE_OPTIONS.find((s) => s.slug === serviceCode)?.title}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Họ và tên *</span>
              <input value={name} onChange={(e) => setName(e.target.value)} required className="vam-input" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Đơn vị / Tổ chức *</span>
              <input value={organization} onChange={(e) => setOrganization(e.target.value)} required className="vam-input" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Email liên hệ</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@congty.vn" className="vam-input" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Số điện thoại</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09xx xxx xxx" className="vam-input" />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold block mb-1">Mục tiêu cần trao đổi *</span>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              required
              minLength={5}
              placeholder="Vấn đề ưu tiên, nhóm đối tượng và quy mô dự kiến"
              className="vam-textarea"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold block mb-1">Thời gian dự kiến</span>
            <select value={timeline} onChange={(e) => setTimeline(e.target.value)} className="vam-select">
              <option>Đang tìm hiểu</option>
              <option>Trong tháng này</option>
              <option>Trong 1–3 tháng</option>
              <option>Theo kế hoạch năm</option>
            </select>
          </label>

          <label className="flex items-start gap-2.5 text-xs text-[#5b6b79]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-4 w-4"
              required
            />
            <span>
              Tôi đồng ý lưu thông tin này để đội ngũ VAM liên hệ tư vấn và phân công xử lý theo{' '}
              <Link href="/quyen-rieng-tu" className="underline text-[#172431]">
                thông báo quyền riêng tư (v2.1-2026-12)
              </Link>.
            </span>
          </label>

          {error && (
            <p role="alert" className="text-sm text-[#991b1b] border-l-4 border-[#991b1b] pl-3 m-0">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? 'Đang gửi yêu cầu…' : 'Gửi nhu cầu'}
          </button>
        </form>
      )}
    </div>
  );
}
