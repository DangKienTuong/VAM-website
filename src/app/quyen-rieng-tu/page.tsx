import { Breadcrumb } from '@/components/PageBits';

export default function PrivacyPage() {
  return (
    <div className="container-vam max-w-3xl pb-20">
      <Breadcrumb title="Quyền riêng tư" />
      <div className="py-6">
        <span className="eyebrow">Phiên bản v2.1-2026-12</span>
        <h1 className="mb-4">Thông tin được sử dụng như thế nào?</h1>
        <p className="text-lg">
          Mô tả nguyên tắc thu thập, lưu trữ, phân quyền và bảo vệ dữ liệu trong hệ thống VAM Group Web V2.
        </p>
      </div>

      <div className="space-y-6">
        <section>
          <h2 className="text-2xl mb-2">Dữ liệu được lưu</h2>
          <p className="m-0">
            Form tư vấn lưu họ tên, đơn vị, thông tin liên hệ (email/điện thoại), nhu cầu, mục tiêu, thời gian dự kiến, danh sách brief đã chọn và phiên bản đồng ý (`notice_version`). Hội thoại AI chỉ lưu trong phạm vi phiên được ký (HttpOnly signed cookie).
          </p>
        </section>
        <section>
          <h2 className="text-2xl mb-2">Phân quyền truy cập</h2>
          <p className="m-0">
            Khách chỉ xem được yêu cầu/hội thoại thuộc phiên của mình. Tư vấn viên nội bộ chỉ xem được lead đang được phân công. Hồ sơ ứng tuyển giảng viên/chuyên gia ở chế độ private và chỉ reviewer được cấp quyền mới được xem.
          </p>
        </section>
        <section>
          <h2 className="text-2xl mb-2">Cookie & liên kết đối tác</h2>
          <p className="m-0">
            Khi truy cập qua liên kết `/go/[code]`, hệ thống ghi nhận `click_id` ẩn danh (không chứa thông tin định danh cá nhân PII) phục vụ đối soát chuyển đổi theo thỏa thuận từng đối tác.
          </p>
        </section>
        <section>
          <h2 className="text-2xl mb-2">Thông tin cần hạn chế</h2>
          <p className="m-0">
            Vui lòng không gửi giấy tờ định danh nhạy cảm, dữ liệu tài chính hoặc y tế trong form trao đổi nhu cầu.
          </p>
        </section>
      </div>
    </div>
  );
}
