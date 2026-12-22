'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bookmark, ChevronDown, Menu, User, X } from 'lucide-react';
import { useBrief } from './BriefProvider';

interface NavService {
  slug: string;
  title: string;
  code: string;
}

const DEFAULT_SERVICES: NavService[] = [
  { code: '01', slug: 'dao-tao-doanh-nghiep', title: 'Đào tạo doanh nghiệp' },
  { code: '02', slug: 'dao-tao-sinh-vien', title: 'Đào tạo sinh viên' },
  { code: '03', slug: 'cung-ung-nhan-su', title: 'Cung ứng nhân sự' },
  { code: '04', slug: 'hop-tac-tuyen-sinh', title: 'Hợp tác phát triển tuyển sinh' },
  { code: '05', slug: 'tu-van-va-trien-khai', title: 'Tư vấn chiến lược và triển khai' },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const { items, removeItem, clearBrief } = useBrief();

  useEffect(() => {
    fetch('/api/v1/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user?.fullName) setUserName(d.user.fullName);
      })
      .catch(() => {});
  }, [pathname]);

  function closeAll() {
    setOpen(false);
    setMega(false);
    setBriefOpen(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#e0e5e8] bg-white">
      <div className="container-vam flex min-h-[80px] items-center justify-between gap-4">
        <Link href="/" onClick={closeAll} className="leading-none whitespace-nowrap">
          <span className="font-heading text-[32px] font-extrabold tracking-[-0.05em] text-[#c45230]">
            VAM
          </span>
          <span className="block text-[9px] font-semibold tracking-[0.45em] text-[#172431] pl-0.5 mt-0.5">
            GROUP
          </span>
        </Link>

        <button
          type="button"
          className="lg:hidden inline-flex items-center gap-1.5 rounded-md border border-[#e0e5e8] px-3 py-2 text-sm"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
          <span>{open ? 'Đóng' : 'Menu'}</span>
        </button>

        <nav
          id="main-nav"
          aria-label="Điều hướng chính"
          className={`${
            open
              ? 'flex flex-col items-start gap-3 py-4 w-full border-t border-[#e0e5e8] lg:border-0 lg:py-0 lg:w-auto lg:flex-row lg:items-center'
              : 'hidden lg:flex lg:items-center'
          } lg:gap-5 text-[13px] font-medium text-[#172431]`}
        >
          <button
            type="button"
            aria-expanded={mega}
            onClick={() => setMega(!mega)}
            className="inline-flex items-center gap-1 py-2 hover:text-[#c45230] cursor-pointer"
          >
            <span>Giải pháp</span>
            <ChevronDown size={14} className={mega ? 'rotate-180 transition-transform' : 'transition-transform'} />
          </button>

          {[
            ['/chuong-trinh', 'Chương trình'],
            ['/du-an', 'Hoạt động'],
            ['/ve-vam', 'Về VAM'],
            ['/thu-vien', 'Tài liệu'],
            ['/blogs', 'Blogs'],
            ['/podcast', 'Podcast'],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={closeAll}
              className={`py-2 hover:text-[#c45230] ${pathname?.startsWith(href) ? 'text-[#c45230]' : ''}`}
            >
              {label}
            </Link>
          ))}

          <button
            type="button"
            onClick={() => setBriefOpen(!briefOpen)}
            aria-expanded={briefOpen}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e0e5e8] px-3 py-1.5 text-xs hover:border-[#c45230] cursor-pointer"
          >
            <Bookmark size={14} className="text-[#c45230]" />
            <span>Brief</span>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#f6e6dd] text-[10px] font-bold text-[#c45230]">
              {items.length}
            </span>
          </button>

          <Link
            href={userName ? '/portal' : '/dang-nhap'}
            onClick={closeAll}
            className="inline-flex items-center gap-1.5 py-2 hover:text-[#c45230]"
          >
            <User size={15} />
            <span>{userName ? 'Tài khoản' : 'Đăng nhập'}</span>
          </Link>

          <Link href="/lien-he" onClick={closeAll} className="btn-primary text-[13px] !min-h-[42px] !py-2 !px-4">
            Kết nối với VAM
          </Link>
        </nav>
      </div>

      {mega && (
        <div className="border-t border-[#e0e5e8] bg-white shadow-lg">
          <div className="container-vam grid grid-cols-1 md:grid-cols-3 gap-8 py-8">
            <div>
              <span className="eyebrow">Hệ sinh thái VAM</span>
              <h2 className="text-2xl mb-3">Giải pháp cho bước phát triển tiếp theo.</h2>
              <Link href="/giai-phap" onClick={closeAll} className="vam-link">
                Xem toàn bộ giải pháp
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {DEFAULT_SERVICES.map((s) => (
                <Link
                  key={s.slug}
                  href={`/giai-phap/${s.slug}`}
                  onClick={closeAll}
                  className="py-1.5 text-[15px] hover:text-[#c45230] border-b border-[#f1f4f5]"
                >
                  <span className="text-xs text-[#c45230] mr-2">{s.code}</span>
                  {s.title}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold tracking-wider text-[#5b6b79] uppercase">
                Theo nhu cầu đơn vị
              </span>
              <Link href="/doanh-nghiep" onClick={closeAll} className="py-1 hover:text-[#c45230]">
                Dành cho doanh nghiệp
              </Link>
              <Link href="/nha-truong" onClick={closeAll} className="py-1 hover:text-[#c45230]">
                Dành cho nhà trường
              </Link>
              <Link href="/chuyen-gia" onClick={closeAll} className="py-1 hover:text-[#c45230]">
                Đội ngũ chuyên môn (BOD)
              </Link>
              <span className="text-[11px] font-semibold tracking-wider text-[#5b6b79] uppercase mt-3">
                Mở rộng hệ sinh thái
              </span>
              <Link href="/khoa-hoc" onClick={closeAll} className="py-1 text-sm hover:text-[#c45230]">
                Khóa học e-learning (M2)
              </Link>
              <Link href="/tu-van/chuyen-gia" onClick={closeAll} className="py-1 text-sm hover:text-[#c45230]">
                Chuyên gia tư vấn độc lập (M3)
              </Link>
            </div>
          </div>
        </div>
      )}

      {briefOpen && (
        <div className="border-t border-[#e0e5e8] bg-[#f7f5ef]">
          <div className="container-vam py-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <span className="eyebrow !mb-1">Brief nhu cầu đã lưu ({items.length})</span>
                <h3 className="text-lg">Toàn bộ mục đã chọn sẽ được chuyển cùng khi gửi yêu cầu.</h3>
              </div>
              <button type="button" onClick={() => setBriefOpen(false)} className="text-sm underline cursor-pointer">
                Đóng
              </button>
            </div>
            {items.length === 0 ? (
              <p className="text-sm m-0">Chưa có dịch vụ hoặc chương trình nào được lưu. Bạn có thể chọn "Lưu vào brief" ở các trang giải pháp.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                  {items.map((item) => (
                    <div
                      key={`${item.type}:${item.slug}`}
                      className="flex items-center justify-between gap-2 rounded-md border border-[#e0e5e8] bg-white p-3"
                    >
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#c45230]">
                          {item.type === 'service' ? 'Dịch vụ' : 'Chương trình'}
                        </span>
                        <span className="text-sm font-medium">{item.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.type, item.slug)}
                        className="text-xs text-[#5b6b79] hover:text-[#991b1b] cursor-pointer"
                        aria-label={`Xóa ${item.title}`}
                      >
                        Xóa
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link href="/lien-he" onClick={closeAll} className="btn-primary !min-h-[40px] !py-2">
                    Chuyển tất cả sang form tư vấn
                  </Link>
                  <button type="button" onClick={clearBrief} className="btn-secondary !min-h-[40px] !py-2">
                    Xóa toàn bộ
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
