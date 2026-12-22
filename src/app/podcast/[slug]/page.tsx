import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, eq, isNull, lte, or } from 'drizzle-orm';
import { db } from '@/db';
import { podcastEpisodes } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';
import { PodcastPlayer } from '@/components/PodcastPlayer';

export const dynamic = 'force-dynamic';

export default async function PodcastEpisodePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const now = new Date();
  const rows = await db
    .select()
    .from(podcastEpisodes)
    .where(
      and(
        eq(podcastEpisodes.slug, slug),
        eq(podcastEpisodes.status, 'published'),
        or(isNull(podcastEpisodes.publishAt), lte(podcastEpisodes.publishAt, now))
      )
    )
    .limit(1);
  const ep = rows[0];
  if (!ep) notFound();

  const isReady = ep.mediaStatus === 'ready' && (ep.mediaUrl || ep.embedUrl);

  return (
    <>
      <div className="container-vam max-w-4xl pb-16">
        <Breadcrumb title={ep.title} parent={{ href: '/podcast', label: 'VAM Podcast' }} />
        <header className="py-6">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="eyebrow !mb-0">{ep.topicLabel}</span>
            <span className={`badge ${isReady ? 'badge-success' : 'badge-warn'}`}>
              {isReady ? 'Media đã sẵn sàng' : 'Đang chuẩn bị audio/video'}
            </span>
          </div>
          <h1 className="mb-4">{ep.title}</h1>
          <p className="text-lg">{ep.summary}</p>
        </header>

        {isReady && ep.mediaUrl ? (
          <PodcastPlayer mediaUrl={ep.mediaUrl} chapters={ep.chaptersJson} transcript={ep.transcript} />
        ) : (
          <div className="rounded-xl border border-[#e0e5e8] bg-[#f7f5ef] p-6 mb-8">
            <h2 className="text-xl mb-2">Media đang được sản xuất</h2>
            <p className="text-sm m-0">
              Theo tiêu chuẩn VAM Web V2.1, nút phát sẽ chỉ hiển thị khi bản ghi chính thức đã được duyệt và sẵn sàng phát hành (không dựng audio giả).
            </p>
          </div>
        )}

        <div className="py-8 space-y-6">
          {ep.questionsJson.length > 0 && (
            <section>
              <h2 className="text-2xl mb-3">Những câu hỏi dẫn dắt</h2>
              <ul className="list-disc pl-6 space-y-2 text-[#5b6b79]">
                {ep.questionsJson.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </section>
          )}

          {ep.relatedBlogSlug && (
            <div className="pt-4 border-t border-[#e0e5e8]">
              <Link href={`/blogs/${ep.relatedBlogSlug}`} className="vam-link">
                Đọc bài viết liên quan trên VAM Blogs
              </Link>
            </div>
          )}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
