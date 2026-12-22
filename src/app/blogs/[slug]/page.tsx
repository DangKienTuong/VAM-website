import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { posts } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.status, 'published')))
    .limit(1);
  const a = rows[0];
  if (!a) notFound();

  return (
    <>
      <article className="container-vam max-w-3xl pb-16">
        <Breadcrumb title={a.title} parent={{ href: '/blogs', label: 'VAM Blogs' }} />
        <header className="py-6">
          <span className="eyebrow">{a.label}</span>
          <h1 className="mb-4">{a.title}</h1>
          <p className="text-lg text-[#172431]">{a.intro}</p>
          <span className="text-xs text-[#5b6b79]">Tác giả: {a.authorName}</span>
        </header>

        <div className="space-y-8 py-6">
          {a.sectionsJson.map(([heading, body]) => (
            <section key={heading}>
              <h2 className="text-2xl mb-2">{heading}</h2>
              <p className="m-0">{body}</p>
            </section>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-[#e0e5e8] flex flex-wrap gap-4">
          <Link href="/lien-he" className="btn-primary">Trao đổi cùng VAM</Link>
          <Link href="/podcast" className="btn-secondary">Khám phá VAM Podcast</Link>
        </div>
      </article>
      <CtaBand />
    </>
  );
}
