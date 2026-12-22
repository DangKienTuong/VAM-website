import Link from 'next/link';
import { Breadcrumb } from '@/components/PageBits';

export default function InstructorPortalPage() {
  return (
    <div className="container-vam pb-20">
      <Breadcrumb title="Không gian giảng viên" parent={{ href: '/portal', label: 'Portal' }} />
      <h1 className="text-3xl mb-3">Không gian giảng viên (M2)</h1>
      <p className="mb-6">Giảng viên xem các lớp học được phân công và vào phòng học để kiểm tra học liệu.</p>
      <Link href="/khoa-hoc/marketing-thuc-hanh" className="btn-primary">Xem khóa Marketing thực hành</Link>
    </div>
  );
}
