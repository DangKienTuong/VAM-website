import { desc, eq, isNull, lte, or, and } from 'drizzle-orm';
import { db } from '@/db';
import { podcastEpisodes } from '@/db/schema';
import { Breadcrumb, CtaBand } from '@/components/PageBits';
import { PodcastClient } from '@/components/PodcastClient';

export const dynamic = 'force-dynamic';

export default async function PodcastPage() {
  const now = new Date();
  const episodes = await db
    .select({
      id: podcastEpisodes.id,
      slug: podcastEpisodes.slug,
      title: podcastEpisodes.title,
      topicLabel: podcastEpisodes.topicLabel,
      summary: podcastEpisodes.summary,
      guestName: podcastEpisodes.guestName,
      mediaStatus: podcastEpisodes.mediaStatus,
    })
    .from(podcastEpisodes)
    .where(
      and(
        eq(podcastEpisodes.status, 'published'),
        or(isNull(podcastEpisodes.publishAt), lte(podcastEpisodes.publishAt, now))
      )
    )
    .orderBy(desc(podcastEpisodes.publishAt));

  return (
    <>
      <div className="container-vam pb-16">
        <Breadcrumb title="VAM Podcast" />
        <section className="rounded-2xl bg-[#153c50] text-white p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
          <div className="lg:col-span-8">
            <span className="eyebrow !text-[#efb68d]">VAM PODCAST</span>
            <h1 className="text-white text-[clamp(30px,4vw,48px)] mb-3">
              Chuyện con người. <em className="!text-[#efb68d]">Chuyện cùng phát triển.</em>
            </h1>
            <p className="text-[#d6e4e8] max-w-xl m-0">
              Không gian trò chuyện về học tập, phát triển đội ngũ và thực hành kinh doanh. Các tập chưa có audio thật sẽ hiển thị rõ trạng thái "Đang chuẩn bị".
            </p>
          </div>
          <div className="lg:col-span-4">
            <div className="sound-wave" aria-hidden="true">
              {Array.from({ length: 17 }, (_, i) => (
                <i key={i} style={{ height: `${25 + ((i * 21) % 60)}%` }} />
              ))}
            </div>
          </div>
        </section>

        <PodcastClient episodes={episodes} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 pt-10 border-t border-[#e0e5e8]">
          <article>
            <span className="eyebrow !text-[10px]">CON NGƯỜI & TỔ CHỨC · ĐỀ XUẤT BIÊN TẬP</span>
            <h3 className="text-2xl mb-2">Giữ chất lượng khi đội ngũ lớn lên</h3>
            <p className="text-sm m-0">Chủ đề đề xuất về quản lý, đào tạo và văn hóa phục vụ (chưa phát hành audio).</p>
          </article>
          <article>
            <span className="eyebrow !text-[10px]">MARKETING & SALES · ĐỀ XUẤT BIÊN TẬP</span>
            <h3 className="text-2xl mb-2">Cùng nhìn về một mục tiêu</h3>
            <p className="text-sm m-0">Chủ đề đề xuất về hành trình khách hàng và phối hợp giữa các đội ngũ (chưa phát hành audio).</p>
          </article>
        </div>
      </div>
      <CtaBand />
    </>
  );
}
