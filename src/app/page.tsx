import Link from 'next/link';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { activities, posts, programs, services } from '@/db/schema';
import { SaveBriefButton } from '@/components/SaveBriefButton';
import { NeedSelector } from '@/components/NeedSelector';
import { CtaBand } from '@/components/PageBits';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [svcList, prgList, actList, postList] = await Promise.all([
    db.select().from(services).where(eq(services.status, 'published')).orderBy(asc(services.sortOrder)),
    db.select().from(programs).where(eq(programs.status, 'published')).orderBy(asc(programs.sortOrder)),
    db.select().from(activities).where(eq(activities.status, 'published')).orderBy(asc(activities.sortOrder)),
    db.select().from(posts).where(eq(posts.status, 'published')).orderBy(desc(posts.publishedAt)),
  ]);

  const featuredPost = postList[0];

  return (
    <div>
      {/* H01: Approved Web V2 Hero with exact locked hook */}
      <section className="bg-[#111b25] text-white py-14 md:py-20">
        <div className="container-vam grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="eyebrow !text-[#d6b59d]">VAM GROUP · ĐÀO TẠO & PHÁT TRIỂN CON NGƯỜI</span>
            <h1 className="text-white text-[clamp(36px,4.5vw,60px)] leading-[1.08] mt-3 mb-5">
              Nâng năng lực đội ngũ.
              <br />
              <em className="!text-[#efb68d]">Tăng hiệu quả thực thi.</em>
            </h1>
            <p className="text-[#c3ccd4] text-base md:text-lg max-w-md">
              Phát triển năng lực đội ngũ. Kết nối nguồn nhân lực. Cùng biến kế hoạch thành những bước đi cụ thể.
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-7">
              <Link href="/chuong-trinh" className="btn-primary">
                Khám phá chương trình
              </Link>
              <Link href="/lien-he" className="vam-link text-white">
                Trao đổi cùng VAM
              </Link>
            </div>
            <div className="flex flex-wrap gap-2 mt-8">
              {['Đào tạo doanh nghiệp', 'Nhân lực', 'Tư vấn triển khai'].map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-3 py-1.5 rounded-full border border-[#41505d] text-[#d1dbe3]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 grid-rows-[200px_200px] md:grid-rows-[230px_230px] gap-3.5">
            <Link
              href="/du-an/digital-marketing"
              className="row-span-2 relative rounded-xl overflow-hidden bg-[#253644] group"
            >
              <img
                src="/images/marketing.jpg"
                alt="Hoạt động đào tạo Digital Marketing của VAM"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08131d]/90 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-4 text-white">
                <small className="block text-[10px] tracking-wider text-[#efb68d] mb-1">
                  HỌC QUA THỰC HÀNH
                </small>
                <strong className="font-heading text-xl md:text-2xl leading-tight block">
                  Năng lực từ trải nghiệm thực tế.
                </strong>
              </div>
            </Link>
            <Link
              href="/du-an/workshop-cv"
              className="relative rounded-xl overflow-hidden bg-[#253644] group"
            >
              <img
                src="/images/workshop.jpg"
                alt="Hoạt động workshop cùng sinh viên"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08131d]/90 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-3 text-white">
                <small className="block text-[10px] tracking-wider text-[#efb68d] mb-0.5">
                  KẾT NỐI NGHỀ NGHIỆP
                </small>
                <strong className="font-heading text-lg leading-tight block">
                  Sẵn sàng cho bước tiếp theo.
                </strong>
              </div>
            </Link>
            <Link
              href="/du-an/hop-tac-nha-truong"
              className="relative rounded-xl overflow-hidden bg-[#253644] group"
            >
              <img
                src="/images/hop-tac.jpg"
                alt="Hoạt động hợp tác của VAM cùng nhà trường"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08131d]/90 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-3 text-white">
                <small className="block text-[10px] tracking-wider text-[#efb68d] mb-0.5">
                  ĐỒNG HÀNH DÀI HẠN
                </small>
                <strong className="font-heading text-lg leading-tight block">
                  Cùng tạo cơ hội.
                </strong>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* H02: Audiences */}
      <section className="container-vam py-16 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="eyebrow">Bắt đầu từ nhu cầu thực tế</span>
            <h2>Cùng tìm một hướng phát triển.</h2>
          </div>
          <p className="max-w-sm m-0 text-sm">
            Lựa chọn chương trình, bổ sung nguồn lực hoặc cùng xây dựng kế hoạch triển khai.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link href="/doanh-nghiep" className="rounded-xl bg-[#edf3f5] p-8 hover:bg-[#e1ecef] transition">
            <span className="text-[11px] font-semibold tracking-wider text-[#c45230]">01 / DOANH NGHIỆP</span>
            <h3 className="text-2xl mt-2 mb-2">Dành cho doanh nghiệp</h3>
            <p className="text-sm m-0">Phát triển đội ngũ, nâng chất lượng phục vụ và năng lực thực thi.</p>
          </Link>
          <Link href="/nha-truong" className="rounded-xl bg-[#edf3f5] p-8 hover:bg-[#e1ecef] transition">
            <span className="text-[11px] font-semibold tracking-wider text-[#c45230]">02 / NHÀ TRƯỜNG</span>
            <h3 className="text-2xl mt-2 mb-2">Dành cho nhà trường</h3>
            <p className="text-sm m-0">Chuẩn bị nghề nghiệp, kết nối doanh nghiệp và phát triển tuyển sinh.</p>
          </Link>
        </div>
      </section>

      {/* H03: Programs */}
      <section className="bg-[#111b25] text-white py-16 md:py-20">
        <div className="container-vam">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <span className="eyebrow !text-[#efb68d]">Học tập gắn với công việc</span>
              <h2 className="text-white">Năng lực mới. Cách làm mới.</h2>
            </div>
            <Link href="/chuong-trinh" className="vam-link text-white">
              Xem tất cả chương trình
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {prgList.slice(0, 4).map((p) => (
              <article
                key={p.id}
                className="rounded-xl bg-[#202d39] border border-[#354553] overflow-hidden flex flex-col"
              >
                <Link href={`/chuong-trinh/${p.slug}`} className="relative h-44 block overflow-hidden">
                  <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                  <span className="absolute bottom-0 inset-x-0 px-3 py-2 text-[10px] bg-gradient-to-t from-[#111b25] text-white">
                    Tư liệu hoạt động VAM
                  </span>
                </Link>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-white text-lg mb-2">{p.title}</h3>
                  <p className="text-[#c0cbd4] text-xs mb-4 flex-1">{p.summary}</p>
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#354553]">
                    <Link href={`/chuong-trinh/${p.slug}`} className="text-xs font-semibold underline text-white">
                      Xem nội dung
                    </Link>
                    <SaveBriefButton
                      dark
                      label="Lưu"
                      item={{ type: 'program', id: p.id, slug: p.slug, title: p.title, version: p.revision }}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* H04: Five Services 2+3 Desktop Layout */}
      <section className="container-vam py-16 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
          <div>
            <span className="eyebrow">Hệ sinh thái VAM</span>
            <h2>Mỗi mục tiêu. Một cách đồng hành.</h2>
          </div>
          <p className="max-w-sm m-0 text-sm">
            Kết nối đào tạo, nhân lực và tư vấn trong cùng một kế hoạch phát triển.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
          {svcList.map((s, idx) => {
            const isFirstTwo = idx < 2;
            const isDark = idx === 0;
            return (
              <div
                key={s.id}
                className={`${isFirstTwo ? 'md:col-span-3' : 'md:col-span-2'} ${
                  isDark
                    ? 'bg-[#173b4d] text-white border-[#173b4d]'
                    : 'bg-[#f0f4f6] text-[#172431] border-[#e0e7eb]'
                } rounded-xl border p-7 flex flex-col min-h-[240px]`}
              >
                <span className={`text-[11px] font-semibold tracking-wider mb-4 ${isDark ? 'text-[#c4dbe5]' : 'text-[#526675]'}`}>
                  GIẢI PHÁP {s.code}
                </span>
                <h3 className={`text-2xl mb-3 ${isDark ? 'text-white' : 'text-[#172431]'}`}>{s.title}</h3>
                <p className={`text-sm mt-0 mb-6 flex-1 ${isDark ? 'text-[#dce8ed]' : 'text-[#526675]'}`}>
                  {s.line}
                </p>
                <div className="flex items-center justify-between gap-2 mt-auto">
                  <Link href={`/giai-phap/${s.slug}`} className={`text-sm font-semibold underline underline-offset-4 ${isDark ? 'text-white' : 'text-[#172431]'}`}>
                    Khám phá dịch vụ
                  </Link>
                  <SaveBriefButton
                    dark={isDark}
                    label="Lưu"
                    item={{ type: 'service', id: s.id, slug: s.slug, title: s.title, version: s.revision }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* H05: Partnership & Need Selector */}
      <section className="bg-[#f1f4f5] py-16 md:py-20">
        <div className="container-vam space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <img
              src="/images/hop-tac.jpg"
              alt="Hoạt động ký kết hợp tác của VAM"
              className="w-full h-[360px] object-cover rounded-xl"
            />
            <div>
              <span className="eyebrow">Cùng đi đường dài</span>
              <h2 className="mb-4">Thấu hiểu trước. Đồng hành sau.</h2>
              <p>
                Từ khảo sát nhu cầu, thống nhất định hướng đến kế hoạch triển khai và rà soát chất lượng theo từng giai đoạn.
              </p>
              <Link href="/ve-vam" className="vam-link mt-3">
                Cách VAM đồng hành
              </Link>
            </div>
          </div>

          <NeedSelector />
        </div>
      </section>

      {/* H06: Activities */}
      <section className="container-vam py-16 md:py-20">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="eyebrow">Hoạt động và hợp tác</span>
            <h2>Từ những hoạt động thực tế.</h2>
          </div>
          <Link href="/du-an" className="vam-link">
            Khám phá hoạt động
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {actList.map((c) => (
            <Link key={c.id} href={`/du-an/${c.slug}`} className="rounded-xl overflow-hidden bg-[#f1f4f5] group">
              <img
                src={c.imageUrl}
                alt={c.title}
                className="w-full h-56 object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="p-5">
                <span className="eyebrow !text-[10px] !mb-2">{c.category}</span>
                <h3 className="text-xl mb-2">{c.title}</h3>
                <p className="text-sm m-0">{c.context}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* H07: Editorial (Blogs + Podcast) */}
      <section className="container-vam pb-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end mb-8">
          <div className="md:col-span-7">
            <span className="eyebrow">VAM Journal</span>
            <h2>
              Tri thức mở. <em>Góc nhìn cùng tiến.</em>
            </h2>
          </div>
          <p className="md:col-span-5 text-sm m-0">
            Từ những câu chuyện về con người đến thực hành trong tổ chức. Một không gian để học hỏi và cùng trao đổi.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {featuredPost && (
            <article className="lg:col-span-7 rounded-xl bg-[#edf3f5] overflow-hidden flex flex-col">
              <img src={featuredPost.imageUrl} alt={featuredPost.title} className="w-full h-64 object-cover" />
              <div className="p-7">
                <span className="eyebrow !mb-2">VAM BLOGS</span>
                <h3 className="text-2xl md:text-3xl mb-2">{featuredPost.title}</h3>
                <p className="text-sm">{featuredPost.intro}</p>
                <Link href={`/blogs/${featuredPost.slug}`} className="vam-link mt-2">
                  Đọc bài viết
                </Link>
              </div>
            </article>
          )}

          <article className="lg:col-span-5 rounded-xl bg-[#173d4e] text-white p-8 flex flex-col justify-center">
            <span className="eyebrow !text-[#efb68d]">VAM PODCAST</span>
            <div className="sound-wave my-4" aria-hidden="true">
              {Array.from({ length: 19 }, (_, i) => (
                <i key={i} style={{ height: `${20 + ((i * 17) % 65)}%` }} />
              ))}
            </div>
            <h3 className="text-white text-2xl md:text-3xl mb-2">
              Những cuộc trò chuyện về con người.
            </h3>
            <p className="text-[#dce8ec] text-sm">
              Năng lực, công việc và những thay đổi trong tổ chức.
            </p>
            <Link href="/podcast" className="vam-link text-white self-start mt-3">
              Khám phá VAM Podcast
            </Link>
          </article>
        </div>
      </section>

      {/* H08: Final CTA */}
      <CtaBand />
    </div>
  );
}
