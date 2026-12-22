import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { posts } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function BlogsPage() {
  const list = await db
    .select()
    .from(posts)
    .where(eq(posts.status, 'published'))
    .orderBy(desc(posts.publishedAt));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="VAM Blogs" />
        <div className="max-w-3xl py-6 mb-6">
          <span className="eyebrow">VAM Blogs</span>
          <h1 className="mb-4">Kiến thức để chuẩn bị triển khai.</h1>
          <p className="text-lg">
            Những câu hỏi giúp doanh nghiệp và nhà trường làm rõ nhu cầu trước khi xây dựng chương trình hoặc kế hoạch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {list.map((a) => (
            <Link key={a.id} href={`/blogs/${a.slug}`} className="border-t-2 border-[#172431] pt-6 group flex flex-col">
              <span className="eyebrow !mb-2">{a.label}</span>
              <h2 className="text-2xl md:text-3xl mb-3 group-hover:text-[#c45230] transition">{a.title}</h2>
              <p className="text-sm flex-1">{a.intro}</p>
              <span className="vam-link self-start mt-3">Đọc bài viết</span>
            </Link>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
