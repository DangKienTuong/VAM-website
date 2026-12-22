import type { Metadata } from 'next';
import './globals.css';
import { BriefProvider } from '@/components/BriefProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AiChatWidget } from '@/components/AiChatWidget';

export const metadata: Metadata = {
  title: {
    default: 'VAM Group | Đào tạo, nhân lực và tư vấn triển khai',
    template: '%s | VAM Group',
  },
  description:
    'Nâng năng lực đội ngũ. Tăng hiệu quả thực thi. Giải pháp đào tạo doanh nghiệp, sinh viên, cung ứng nhân sự, phát triển tuyển sinh và tư vấn triển khai.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Nunito:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <BriefProvider>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <AiChatWidget />
        </BriefProvider>
      </body>
    </html>
  );
}
