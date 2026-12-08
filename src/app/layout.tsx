import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, Cinzel, Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import { RealmShellProvider } from '@/components/shell/RealmShellProvider';
import { RealmHeader } from '@/components/shell/RealmHeader';
import { SiteFooter } from '@/components/shell/SiteFooter';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['vietnamese', 'latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-cormorant',
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-be-vietnam',
});

// Chỉ dùng cho chữ Latin không dấu, số La Mã và độ số theo đặc tả mục 2
const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['500', '700'],
  display: 'swap',
  variable: '--font-cinzel',
});

function resolveMetadataBase(): URL {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (rawUrl) {
    try {
      return new URL(rawUrl);
    } catch {
      // Dự phòng về localhost khi biến môi trường chưa hợp lệ ở môi trường dev
    }
  }
  return new URL('http://localhost:3000');
}

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: 'Thiên Cơ Các — Tra Cứu Huyền Học Đông – Tây Cổ Phong',
    template: '%s | Thiên Cơ Các',
  },
  description:
    'Không gian tra cứu huyền học cổ phong miễn phí, không cơ sở dữ liệu: Tử Vi, Bát Tự, Kinh Dịch, Lịch Vạn Niên và Bản Đồ Sao Phương Tây.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-theme="east"
      className={`${cormorantGaramond.variable} ${beVietnamPro.variable} ${cinzel.variable}`}
    >
      <body className="antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded focus:border focus:border-metal focus:bg-bg-elevated focus:text-surface-text focus:text-sm focus:font-medium"
        >
          Bỏ qua đến nội dung chính
        </a>
        <RealmShellProvider>
          <RealmHeader />
          <main id="main-content" className="flex-1 flex flex-col">
            {children}
          </main>
          <SiteFooter />
        </RealmShellProvider>
      </body>
    </html>
  );
}
