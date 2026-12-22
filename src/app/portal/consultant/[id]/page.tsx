import Link from 'next/link';
import { Breadcrumb } from '@/components/PageBits';

export default async function ConsultantLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="container-vam pb-20">
      <Breadcrumb title={`Lead ${id.slice(0, 8)}`} parent={{ href: '/portal/consultant', label: 'Lead được phân công' }} />
      <div className="rounded-xl border border-[#e0e5e8] bg-white p-8">
        <h1 className="text-2xl mb-2">Chi tiết yêu cầu tư vấn</h1>
        <p className="text-sm">Vui lòng thao tác trực tiếp tại bảng Lead được phân công để đảm bảo quyền cập nhật atomic.</p>
        <Link href="/portal/consultant" className="btn-primary mt-2">Về danh sách Lead</Link>
      </div>
    </div>
  );
}
