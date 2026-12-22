import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { documents } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';
import { LibraryClient } from '@/components/LibraryClient';

export const dynamic = 'force-dynamic';

export default async function LibraryPage() {
  const docs = await db
    .select()
    .from(documents)
    .where(eq(documents.status, 'published'))
    .orderBy(asc(documents.sortOrder));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="Thư viện tài liệu" />
        <div className="max-w-3xl py-6 mb-4">
          <span className="eyebrow">Sales kit VAM</span>
          <h1 className="mb-4">Tài liệu để lựa chọn hướng hợp tác.</h1>
          <p className="text-lg">
            Tải hồ sơ giới thiệu hoặc leaflet theo nhu cầu của đơn vị. Tài liệu cung cấp phạm vi tham khảo trước khi lập đề xuất cụ thể (không khóa form tải tài liệu cơ bản).
          </p>
        </div>
        <LibraryClient docs={docs} />
      </div>
      <CtaBand />
    </>
  );
}
