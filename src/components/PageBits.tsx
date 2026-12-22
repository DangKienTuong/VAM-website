import Link from 'next/link';

export function Breadcrumb({
  title,
  parent,
}: {
  title: string;
  parent?: { href: string; label: string };
}) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#5b6b79] py-6">
      <Link href="/" className="hover:underline">Trang chủ</Link>
      <span>/</span>
      {parent && (
        <>
          <Link href={parent.href} className="hover:underline">{parent.label}</Link>
          <span>/</span>
        </>
      )}
      <span className="text-[#172431] font-medium">{title}</span>
    </nav>
  );
}

export function CtaBand({ serviceSlug, serviceTitle }: { serviceSlug?: string; serviceTitle?: string }) {
  const href = serviceSlug
    ? `/lien-he?service=${encodeURIComponent(serviceSlug)}`
    : serviceTitle
      ? `/lien-he?service=${encodeURIComponent(serviceTitle)}`
      : '/lien-he';

  return (
    <section className="bg-[#173b4d] text-white py-16">
      <div className="container-vam flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="eyebrow !text-[#efb68d]">Bắt đầu cùng VAM</span>
          <h2 className="text-white">Cùng trao đổi hướng phát triển.</h2>
          <p className="text-[#d3e0d5] mb-0 max-w-xl">
            Làm rõ nhu cầu để xác định phạm vi, nguồn lực và bước tiếp theo phù hợp với đơn vị của bạn.
          </p>
        </div>
        <Link href={href} className="btn-light whitespace-nowrap">
          Gửi nhu cầu
        </Link>
      </div>
    </section>
  );
}
