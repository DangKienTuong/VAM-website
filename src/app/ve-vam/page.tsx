import Link from 'next/link';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export default function AboutPage() {
  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Về VAM" />
        <div className="max-w-3xl py-6">
          <span className="eyebrow">VAM Group</span>
          <h1 className="mb-4">Kết nối năng lực với nhu cầu thực hiện.</h1>
          <p className="text-lg">
            VAM đồng hành cùng doanh nghiệp, nhà trường và người học qua đào tạo, phát triển nhân lực và tư vấn gắn với triển khai.
          </p>
        </div>

        <img src="/images/marketing.jpg" alt="Hoạt động đào tạo Digital Marketing của VAM" className="w-full max-h-[420px] object-cover rounded-xl bg-[#f1f4f5]" />

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-14">
          <h2 className="lg:col-span-5">Một hệ sinh thái, nhiều cách phối hợp.</h2>
          <div className="lg:col-span-7 space-y-4">
            <p className="mt-0">
              Nhu cầu công việc của doanh nghiệp có thể trở thành đầu vào cho chương trình đào tạo. Hoạt động đào tạo giúp chuẩn bị đội ngũ, còn tư vấn hỗ trợ xác định ưu tiên và kế hoạch thực hiện.
            </p>
            <p>
              VAM lựa chọn các dịch vụ phù hợp với từng bài toán, từ nâng cao kỹ năng đến kết nối nhân sự hoặc triển khai hoạt động phát triển khách hàng. Mỗi hợp tác có phạm vi và trách nhiệm cụ thể.
            </p>
          </div>
        </section>

        <section className="rounded-xl bg-[#f1f4f5] p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-10 mb-14">
          <div>
            <span className="eyebrow">Đồng hành dài hạn</span>
            <h2>Thống nhất trước, đánh giá trong quá trình.</h2>
          </div>
          <div className="space-y-4">
            <div>
              <h3 className="text-xl mb-1">Định hướng hợp tác</h3>
              <p className="text-sm m-0">MOU xác lập định hướng đồng hành. Kế hoạch và thỏa thuận triển khai làm rõ nội dung, đầu ra, trách nhiệm và tiêu chí đánh giá.</p>
            </div>
            <div>
              <h3 className="text-xl mb-1">Rà soát chất lượng</h3>
              <p className="text-sm m-0">Với hợp tác dài hạn, hai bên có thể rà soát chất lượng hằng năm và cập nhật kế hoạch theo nhu cầu thực tế.</p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-6">
          <div className="lg:col-span-5">
            <h2>Đội ngũ theo phạm vi chuyên môn.</h2>
            <p className="text-sm">Chuyên gia và người phụ trách được lựa chọn theo nội dung của từng đề xuất.</p>
          </div>
          <div className="lg:col-span-7">
            <h3 className="text-2xl mb-1">Ban điều hành & Cố vấn</h3>
            <p className="text-sm">
              Đồng bộ thông tin Ban điều hành gồm Mr Tuấn (Tuấn Lê), Ms Thy và Will Nguyen theo quyết định VAM Web V2.1.
            </p>
            <Link href="/chuyen-gia" className="vam-link">
              Xem hồ sơ đội ngũ chuyên môn
            </Link>
          </div>
        </section>
      </div>
      <CtaBand />
    </>
  );
}
