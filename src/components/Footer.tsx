import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#111b25] text-[#e1e7ec] pt-16 pb-8">
      <div className="container-vam grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Link href="/" className="inline-block leading-none">
            <span className="font-heading text-[32px] font-extrabold tracking-[-0.05em] text-[#c45230]">
              VAM
            </span>
            <span className="block text-[9px] font-semibold tracking-[0.45em] text-white pl-0.5 mt-0.5">
              GROUP
            </span>
          </Link>
          <p className="text-[#c3ccd4] text-sm mt-4">
            Đào tạo, phát triển nhân lực và tư vấn gắn với triển khai.
          </p>
          <div className="flex flex-col gap-1 text-sm mt-3">
            <a href="mailto:info@vamgroup.vn" className="hover:text-[#efb68d]">
              info@vamgroup.vn
            </a>
            <a href="tel:+84903301772" className="hover:text-[#efb68d]">
              0903 301 772
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <h3 className="text-white text-base mb-2">Khám phá VAM</h3>
          <Link href="/ve-vam" className="text-[#c3ccd4] hover:text-white">Về VAM</Link>
          <Link href="/giai-phap" className="text-[#c3ccd4] hover:text-white">Hệ sinh thái giải pháp</Link>
          <Link href="/chuong-trinh" className="text-[#c3ccd4] hover:text-white">Chương trình đào tạo</Link>
          <Link href="/doanh-nghiep" className="text-[#c3ccd4] hover:text-white">Dành cho doanh nghiệp</Link>
          <Link href="/nha-truong" className="text-[#c3ccd4] hover:text-white">Dành cho nhà trường</Link>
          <Link href="/du-an" className="text-[#c3ccd4] hover:text-white">Hoạt động và hợp tác</Link>
          <Link href="/chuyen-gia" className="text-[#c3ccd4] hover:text-white">Đội ngũ chuyên môn</Link>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <h3 className="text-white text-base mb-2">Tài liệu & cộng tác</h3>
          <Link href="/thu-vien" className="text-[#c3ccd4] hover:text-white">Hồ sơ và leaflet</Link>
          <Link href="/blogs" className="text-[#c3ccd4] hover:text-white">VAM Blogs</Link>
          <Link href="/podcast" className="text-[#c3ccd4] hover:text-white">VAM Podcast</Link>
          <Link href="/dang-ky-giang-day" className="text-[#efb68d] hover:text-white">Đăng ký giảng dạy</Link>
          <Link href="/dang-ky-chuyen-gia" className="text-[#efb68d] hover:text-white">Đăng ký chuyên gia tư vấn</Link>
          <Link href="/quyen-rieng-tu" className="text-[#c3ccd4] hover:text-white">Thông tin và quyền riêng tư</Link>
        </div>

        <div>
          <h3 className="text-white text-base mb-2">Bắt đầu hợp tác</h3>
          <p className="text-[#c3ccd4] text-sm mb-4">
            Chia sẻ mục tiêu và nguồn lực hiện có. VAM cùng đơn vị làm rõ hướng triển khai.
          </p>
          <Link href="/lien-he" className="btn-primary">
            Gửi nhu cầu
          </Link>
        </div>
      </div>

      <div className="container-vam border-t border-white/10 mt-12 pt-6 flex flex-wrap justify-between gap-4 text-xs text-[#9cb0c0]">
        <span>© 2026 VAM Group</span>
        <span>Kết nối doanh nghiệp, nhà trường và người học.</span>
      </div>
    </footer>
  );
}
