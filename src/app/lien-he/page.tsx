import Link from 'next/link';
import { Breadcrumb } from '@/components/PageBits';
import { LeadInquiryForm } from '@/components/LeadInquiryForm';

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const query = await searchParams;

  return (
    <div className="container-vam pb-20">
      <Breadcrumb title="Trao đổi nhu cầu" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
        <div className="lg:col-span-5">
          <span className="eyebrow">Trao đổi cùng VAM</span>
          <h1 className="text-[clamp(34px,4vw,48px)] mb-4">Bắt đầu từ mục tiêu của bạn.</h1>
          <p className="text-base">
            Chọn nhóm nhu cầu và chia sẻ bối cảnh. Form và trợ lý AI dùng chung một pipeline tiếp nhận (Leads API) có chống trùng Idempotency và chia lượt tự động (round-robin).
          </p>
          <div className="flex flex-col gap-2 text-sm mt-6 font-medium">
            <a href="mailto:info@vamgroup.vn" className="hover:text-[#c45230]">info@vamgroup.vn</a>
            <a href="tel:+84903301772" className="hover:text-[#c45230]">0903 301 772</a>
            <Link href="/thu-vien" className="vam-link self-start mt-2">
              Xem tài liệu trước khi trao đổi
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadInquiryForm
            initialServiceSlug={query.service}
            conversationId={query.conversation}
            referralCode={query.ref}
          />
        </div>
      </div>
    </div>
  );
}
