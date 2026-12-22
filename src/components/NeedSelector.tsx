'use client';

import Link from 'next/link';
import { useState } from 'react';

const RULES = [
  {
    audience: 'Doanh nghiệp',
    goal: 'Nâng năng lực đội ngũ bán hàng & dịch vụ',
    serviceSlug: 'dao-tao-doanh-nghiep',
    title: 'Đào tạo doanh nghiệp',
    summary: 'Thiết kế chuyên đề gắn với tình huống thực tế của đội ngũ tư vấn, CSKH, sales và quản lý tuyến đầu.',
  },
  {
    audience: 'Doanh nghiệp',
    goal: 'Bổ sung nhân sự triển khai theo vị trí',
    serviceSlug: 'cung-ung-nhan-su',
    title: 'Cung ứng nhân sự',
    summary: 'Làm rõ tiêu chí vị trí, kết nối nguồn ứng viên và phối hợp đào tạo bổ sung trước tiếp nhận.',
  },
  {
    audience: 'Doanh nghiệp',
    goal: 'Kết nối Marketing – Sales & CRM',
    serviceSlug: 'tu-van-va-trien-khai',
    title: 'Tư vấn chiến lược và triển khai',
    summary: 'Xác định ưu tiên, chuẩn hóa quy trình chăm sóc khách hàng và đồng hành triển khai cùng đội ngũ.',
  },
  {
    audience: 'Nhà trường',
    goal: 'Chuẩn bị kỹ năng nghề nghiệp cho sinh viên',
    serviceSlug: 'dao-tao-sinh-vien',
    title: 'Đào tạo sinh viên',
    summary: 'Workshop CV, phỏng vấn, Digital Marketing thực hành và kết nối trải nghiệm doanh nghiệp.',
  },
  {
    audience: 'Nhà trường',
    goal: 'Phát triển truyền thông & hành trình tuyển sinh',
    serviceSlug: 'hop-tac-tuyen-sinh',
    title: 'Hợp tác phát triển tuyển sinh',
    summary: 'Phối hợp truyền thông từ thông tin nhà trường phê duyệt và theo dõi người học quan tâm.',
  },
];

export function NeedSelector() {
  const [audience, setAudience] = useState<'Doanh nghiệp' | 'Nhà trường'>('Doanh nghiệp');
  const filtered = RULES.filter((r) => r.audience === audience);
  const [goalIdx, setGoalIdx] = useState(0);
  const selected = filtered[goalIdx] || filtered[0];

  return (
    <div className="rounded-xl border border-[#e0e5e8] bg-[#f7f5ef] p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-5">
        <span className="eyebrow">Bộ chọn nhu cầu nhanh</span>
        <h3 className="text-2xl md:text-3xl mb-3">Bạn đang ưu tiên bài toán nào?</h3>
        <p className="text-sm mb-5">
          Chọn nhóm đơn vị và mục tiêu chính để xem hướng hợp tác phù hợp nhất.
        </p>
        <div className="flex gap-2">
          {(['Doanh nghiệp', 'Nhà trường'] as const).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => {
                setAudience(a);
                setGoalIdx(0);
              }}
              aria-pressed={audience === a}
              className={`rounded-md px-4 py-2 text-sm font-semibold border cursor-pointer ${
                audience === a
                  ? 'bg-[#111b25] text-white border-[#111b25]'
                  : 'bg-white text-[#172431] border-[#d8e1e8]'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#5b6b79] block mb-1.5">
            Mục tiêu ưu tiên
          </span>
          <select
            className="vam-select"
            value={goalIdx}
            onChange={(e) => setGoalIdx(Number(e.target.value))}
          >
            {filtered.map((r, i) => (
              <option key={r.goal} value={i}>
                {r.goal}
              </option>
            ))}
          </select>
        </label>

        <div className="rounded-lg bg-white border border-[#e0e5e8] p-5">
          <span className="text-xs font-semibold text-[#c45230]">Đề xuất phù hợp</span>
          <h4 className="font-heading text-xl mt-1 mb-2">{selected.title}</h4>
          <p className="text-sm mt-0 mb-4">{selected.summary}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={`/giai-phap/${selected.serviceSlug}`} className="btn-secondary !min-h-[40px] !py-2">
              Xem giải pháp
            </Link>
            <Link href={`/lien-he?service=${encodeURIComponent(selected.serviceSlug)}`} className="btn-primary !min-h-[40px] !py-2">
              Trao đổi nhu cầu này
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
