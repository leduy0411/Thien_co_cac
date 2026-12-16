import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, Cormorant_Garamond } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import { RealmShellProvider } from '@/components/shell/RealmShellProvider';
import { RealmHeader } from '@/components/shell/RealmHeader';
import { SiteFooter } from '@/components/shell/SiteFooter';
import { SealRoughFilterDefs } from '@/components/ornaments/AntiqueOrnaments';
import { AudioProvider } from '@/components/audio/AudioProvider';
import { InkPageTransition } from '@/components/motion/InkPageTransition';
import { PwaInstallPrompt } from '@/components/shell/PwaInstallPrompt';
import { EntryGateOverlay } from '@/components/shell/EntryGateOverlay';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-cormorant',
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-be-vietnam',
});

const notoSerifTC = localFont({
  src: '../assets/fonts/NotoSerifTC-Subset.woff2',
  weight: '400 700',
  display: 'swap',
  variable: '--font-noto-serif-tc',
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
  themeColor: '#0A0F1A',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: 'Thiên Cơ Các — Đại Sảnh Huyền Học Phương Đông Cổ Phong',
    template: '%s | Thiên Cơ Các',
  },
  description:
    'Không gian tra cứu huyền học Phương Đông cổ phong miễn phí, riêng tư ngay trên thiết bị: Tử Vi Đẩu Số, Bát Tự Tứ Trụ, Gieo Quẻ Kinh Dịch, Lịch Vạn Niên, 12 Con Giáp và 14 Chính Tinh.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: 'Thiên Cơ Các',
    statusBarStyle: 'black-translucent',
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'Thiên Cơ Các',
    title: 'Thiên Cơ Các — Đại Sảnh Huyền Học Phương Đông Cổ Phong',
    description:
      'Tử Vi Đẩu Số, Bát Tự Tứ Trụ, Gieo Quẻ Kinh Dịch, Lịch Vạn Niên, 12 Con Giáp và 14 Chính Tinh.',
    images: [
      {
        url: '/images/og-default.png',
        width: 1200,
        height: 630,
        alt: 'Thiên Cơ Các — Tử Vi · Bát Tự · Gieo Quẻ Kinh Dịch',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Thiên Cơ Các — Đại Sảnh Huyền Học Phương Đông Cổ Phong',
    description:
      'Tử Vi Đẩu Số, Bát Tự Tứ Trụ, Gieo Quẻ Kinh Dịch, Lịch Vạn Niên, 12 Con Giáp và 14 Chính Tinh.',
    images: ['/images/og-default.png'],
  },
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
      className={`${cormorantGaramond.variable} ${beVietnamPro.variable} ${notoSerifTC.variable}`}
    >
      <body className="antialiased">
        <SealRoughFilterDefs />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded focus:border focus:border-metal focus:bg-bg-elevated focus:text-surface-text focus:text-sm focus:font-medium"
        >
          Bỏ qua đến nội dung chính
        </a>
        <AudioProvider>
          <RealmShellProvider>
            <InkPageTransition />
            <RealmHeader />
            <main id="main-content" className="flex-1 flex flex-col safe-content-bottom">
              {children}
            </main>
            <PwaInstallPrompt />
            <SiteFooter />
            <EntryGateOverlay />
          </RealmShellProvider>
        </AudioProvider>
      </body>
    </html>
  );
}
