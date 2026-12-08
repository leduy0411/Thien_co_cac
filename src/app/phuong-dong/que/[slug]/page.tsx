import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getHexagramByNumber,
  getHexagramBySlug,
  getPublishedHexagramParams,
} from '@/lib/east-data';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
  HexagramLinesSvg,
} from '@/components/east/EastScrollPrimitives';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildFaqPageJsonLd } from '@/lib/seo';

export function generateStaticParams(): Array<{ slug: string }> {
  return getPublishedHexagramParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hex = getHexagramBySlug(slug);
  if (!hex) {
    return {
      title: 'Không Tìm Thấy Quẻ Dịch',
      robots: { index: false },
    };
  }

  return {
    title: `Quẻ ${hex.number} ${hex.fullName} — Ý Nghĩa & Ứng Dụng Chu Dịch`,
    description: `${hex.fullName}: ${hex.theme}. ${hex.summary}`,
    alternates: {
      canonical: `/phuong-dong/que/${hex.slug}`,
    },
    ...(hex.contentStatus === 'draft'
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default async function QueDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hex = getHexagramBySlug(slug);
  if (!hex) {
    notFound();
  }

  const nuclearHex = getHexagramByNumber(hex.nuclearNumber);
  const prevHex = getHexagramByNumber(hex.number === 1 ? 64 : hex.number - 1);
  const nextHex = getHexagramByNumber(hex.number === 64 ? 1 : hex.number + 1);

  const faqs = [
    {
      question: `Quẻ ${hex.number} ${hex.fullName} được cấu thành từ hai quái nào?`,
      answer: `Quẻ ${hex.fullName} có Thượng Quái (3 hào trên) là ${hex.upperTrigramLabel} và Hạ Quái (3 hào dưới) là ${hex.lowerTrigramLabel}, mang thông điệp trọng tâm "${hex.theme}".`,
    },
    {
      question: `Quẻ Hỗ của quẻ ${hex.fullName} là quẻ nào?`,
      answer: nuclearHex
        ? `Khi lấy hào 2–4 làm hạ quái và hào 3–5 làm thượng quái, Quẻ Hỗ nội tại của ${hex.fullName} là Quẻ ${nuclearHex.number} (${nuclearHex.fullName}), phản ánh diễn biến tiềm ẩn bên trong sự việc.`
        : `Quẻ Hỗ được lập từ bốn hào giữa (hào 2 đến hào 5) của quẻ chủ.`,
    },
    {
      question: `Làm sao mở quẻ ${hex.fullName} trên bàn gieo đồng tiền?`,
      answer: `Bạn có thể truy cập công cụ Gieo Quẻ với mã tĩnh ?q=${hex.staticCode} (hào 1 ở đầu chuỗi) hoặc tự tay gieo ba đồng tiền cổ để kiểm tra có hào động 6 hay 9 hay không.`,
    },
  ];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Trang chủ', path: '/' },
    { name: 'Phương Đông', path: '/phuong-dong' },
    { name: 'Gieo Quẻ', path: '/phuong-dong/gieo-que' },
    { name: `Quẻ ${hex.number} · ${hex.fullName}`, path: `/phuong-dong/que/${hex.slug}` },
  ]);
  const faqJsonLd = buildFaqPageJsonLd(faqs);

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />
      <nav aria-label="Đường dẫn" className="text-xs text-text-muted flex items-center gap-2">
        <Link href="/phuong-dong" className="hover:text-surface-text underline">
          Sảnh Phương Đông
        </Link>
        <span>/</span>
        <Link href="/phuong-dong/gieo-que" className="hover:text-surface-text underline">
          Gieo Quẻ
        </Link>
        <span>/</span>
        <span className="text-surface-text">
          Quẻ {hex.number} · {hex.fullName}
        </span>
      </nav>

      <AntiqueScrollCard>
        <div className="space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-metal/35 pb-5">
            <div className="flex items-center gap-4">
              <HexagramLinesSvg bits={hex.bits} className="w-28 h-28 shrink-0" />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-ritual text-xs tracking-widest uppercase text-metal">
                    CHU DỊCH · QUẺ SỐ {hex.number}
                  </span>
                  {hex.contentStatus === 'draft' ? (
                    <span className="px-2 py-0.5 rounded border border-accent-primary/60 text-[11px] text-accent-text">
                      Bản thảo chờ duyệt (noindex)
                    </span>
                  ) : null}
                </div>
                <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
                  {hex.fullName}
                </h1>
                <p className="text-sm text-metal font-medium">{hex.theme}</p>
              </div>
            </div>

            <CinnabarSealStamp label={`QUẺ ${hex.number}`} subLabel="VĂN VƯƠNG" />
          </header>

          {/* Thượng quái / Hạ quái / Quẻ hỗ */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="rounded border border-metal/35 bg-bg p-3.5">
              <p className="text-xs text-text-muted">Thượng Quái (Hào 4–6)</p>
              <p className="font-heading text-lg font-bold text-surface-text mt-0.5">
                {hex.upperTrigramLabel}
              </p>
            </div>
            <div className="rounded border border-metal/35 bg-bg p-3.5">
              <p className="text-xs text-text-muted">Hạ Quái (Hào 1–3)</p>
              <p className="font-heading text-lg font-bold text-surface-text mt-0.5">
                {hex.lowerTrigramLabel}
              </p>
            </div>
            <div className="rounded border border-metal/35 bg-bg p-3.5">
              <p className="text-xs text-text-muted">Quẻ Hỗ Nội Tại</p>
              {nuclearHex ? (
                <Link
                  href={`/phuong-dong/que/${nuclearHex.slug}`}
                  className="font-heading text-lg font-bold text-metal hover:underline block mt-0.5"
                >
                  Quẻ {nuclearHex.number} · {nuclearHex.fullName}
                </Link>
              ) : null}
            </div>
          </div>

          {/* Nội dung luận giải gốc */}
          <div className="space-y-4 text-sm sm:text-base text-surface-text leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Tượng Quẻ &amp; Khí Cục
              </h2>
              <p>{hex.summary}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Gợi Ý Ứng Xử &amp; Hành Động
              </h2>
              <p>{hex.counsel}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Điều Cần Lưu Tâm
              </h2>
              <p>{hex.caution}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-metal/30">
            <Link
              href={`/phuong-dong/gieo-que?q=${hex.staticCode}`}
              className="touch-target inline-flex items-center px-5 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary text-sm font-medium"
            >
              Mở Quẻ Này Trên Bàn Gieo (?q={hex.staticCode})
            </Link>
            <p className="text-xs text-text-muted">
              Nội dung mang tính giải trí, tham khảo.
            </p>
          </div>
        </div>
      </AntiqueScrollCard>

      <section className="rounded border border-metal/40 bg-bg-elevated p-5 sm:p-6 space-y-4">
        <h2 className="font-heading text-2xl font-bold text-surface-text">
          Phương Pháp Đọc Quẻ {hex.fullName} Trong Chu Dịch
        </h2>
        <p className="text-sm text-text-muted leading-relaxed">
          Trong phép bốc dịch bằng ba đồng tiền cổ, mỗi quẻ gồm sáu hào xếp từ dưới lên trên
          (Sơ hào đến Thượng hào). Khi quẻ {hex.fullName} xuất hiện ở dạng tĩnh (mã{' '}
          <code>{hex.staticCode}</code>), trọng tâm luận giải nằm ở tượng quái{' '}
          {hex.upperTrigramLabel} trên {hex.lowerTrigramLabel} cùng nội dung{' '}
          {nuclearHex ? (
            <Link href={`/phuong-dong/que/${nuclearHex.slug}`} className="text-metal underline">
              Quẻ Hỗ {nuclearHex.fullName}
            </Link>
          ) : (
            'Quẻ Hỗ'
          )}
          . Nếu có hào động (giá trị 6 hoặc 9), bạn hãy xem thêm Quẻ Biến tại{' '}
          <Link href="/phuong-dong/gieo-que" className="text-metal underline">
            Bàn Gieo Quẻ Kinh Dịch
          </Link>{' '}
          để nắm bắt xu hướng chuyển hóa của hoàn cảnh.
        </p>

        <div className="space-y-3 pt-2 border-t border-metal/25">
          <h3 className="font-heading text-lg font-bold text-metal">
            Hỏi Đáp Nhanh Về Quẻ {hex.number}
          </h3>
          {faqs.map((faq) => (
            <div key={faq.question} className="space-y-1">
              <h4 className="text-sm font-semibold text-surface-text">{faq.question}</h4>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Điều hướng quẻ liền kề */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {prevHex ? (
          <Link
            href={`/phuong-dong/que/${prevHex.slug}`}
            className="touch-target inline-flex items-center px-4 py-2 rounded border border-metal/45 bg-bg-elevated text-xs sm:text-sm text-surface-text"
          >
            ← Quẻ {prevHex.number}: {prevHex.fullName}
          </Link>
        ) : null}
        {nextHex ? (
          <Link
            href={`/phuong-dong/que/${nextHex.slug}`}
            className="touch-target inline-flex items-center px-4 py-2 rounded border border-metal/45 bg-bg-elevated text-xs sm:text-sm text-surface-text"
          >
            Quẻ {nextHex.number}: {nextHex.fullName} →
          </Link>
        ) : null}
      </div>
    </section>
  );
}
