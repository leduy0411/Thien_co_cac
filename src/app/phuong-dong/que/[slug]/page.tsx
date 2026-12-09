import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import {
  getAllHexagrams,
  getClassicalHexagramByNumber,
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
      title: 'Không Tìm Thấy Quẻ Kinh Dịch',
      robots: { index: false },
    };
  }

  return {
    title: `Quẻ ${hex.number}: ${hex.fullName} — Nguyên Văn Kinh Dịch, Thoán Từ & 6 Hào`,
    description: `${hex.fullName} (${hex.theme}): ${hex.giaiNghiaDoiThuong}`,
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

  const classical = getClassicalHexagramByNumber(hex.number);
  const nuclearHex = getHexagramByNumber(hex.nuclearNumber);
  const prevHex = getHexagramByNumber(hex.number === 1 ? 64 : hex.number - 1);
  const nextHex = getHexagramByNumber(hex.number === 64 ? 1 : hex.number + 1);
  const neighborHexagrams = getAllHexagrams().filter(
    (h) => h.upperTrigram === hex.upperTrigram && h.number !== hex.number
  );

  const faqs = [
    {
      question: `Quẻ số ${hex.number} ${hex.fullName} gồm Thượng quái và Hạ quái nào?`,
      answer: `${hex.fullName} (${hex.tenHan}) gồm Thượng quái là ${hex.upperTrigramLabel} (ba hào trên 4–6) và Hạ quái là ${hex.lowerTrigramLabel} (ba hào dưới 1–3), mang ý nghĩa chủ đạo: "${hex.theme}".`,
    },
    {
      question: `Quẻ Hỗ của ${hex.fullName} là quẻ nào?`,
      answer: nuclearHex
        ? `Khi lấy hào 2–4 làm hạ quái và hào 3–5 làm thượng quái, Quẻ Hỗ nội tại của ${hex.fullName} là Quẻ ${nuclearHex.number} (${nuclearHex.fullName}), phản ánh diễn biến tiềm ẩn bên trong sự việc.`
        : `Quẻ Hỗ được lập từ bốn hào giữa (hào 2 đến hào 5) của quẻ chủ.`,
    },
    {
      question: `Làm sao mở quẻ ${hex.fullName} trên bàn gieo đồng tiền?`,
      answer: `Bạn có thể bấm trực tiếp nút mở quẻ bên dưới để xem cấu trúc tĩnh của ${hex.fullName}, hoặc tự tay gieo ba đồng tiền cổ để kiểm tra có hào động hay không.`,
    },
  ];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Đại sảnh', path: '/' },
    { name: 'Gieo Quẻ Kinh Dịch', path: '/phuong-dong/gieo-que' },
    { name: `Quẻ ${hex.number} · ${hex.fullName}`, path: `/phuong-dong/que/${hex.slug}` },
  ]);
  const faqJsonLd = buildFaqPageJsonLd(faqs);

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />

      <nav aria-label="Đường dẫn" className="text-xs text-text-muted flex items-center gap-2">
        <Link href="/" className="hover:text-surface-text underline">
          Đại Sảnh
        </Link>
        <span>/</span>
        <Link href="/phuong-dong/gieo-que" className="hover:text-surface-text underline">
          Gieo Quẻ Kinh Dịch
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
                  {hex.tenHan ? (
                    <span
                      lang="zh-Hant"
                      className="font-han px-2 py-0.5 rounded border border-metal/45 bg-bg text-sm text-gold font-medium"
                    >
                      {hex.tenHan}
                    </span>
                  ) : null}
                  {hex.contentStatus === 'draft' ? (
                    <span className="px-2 py-0.5 rounded border border-accent-primary/60 text-[11px] text-accent-text">
                      Bản thảo đang hiệu đính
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

          {/* Thượng quái / Hạ quái / Quẻ hỗ dạng thẻ nhỏ Ngọc Bài */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="jade-tile p-3.5">
              <p className="text-xs text-text-muted">Thượng Quái (Hào 4–6)</p>
              <p className="font-heading text-lg font-bold text-moon mt-0.5">
                {hex.upperTrigramLabel}
              </p>
            </div>
            <div className="jade-tile p-3.5">
              <p className="text-xs text-text-muted">Hạ Quái (Hào 1–3)</p>
              <p className="font-heading text-lg font-bold text-moon mt-0.5">
                {hex.lowerTrigramLabel}
              </p>
            </div>
            <div className="jade-tile sword-sheen p-3.5">
              <p className="text-xs text-text-muted">Quẻ Hỗ Nội Tại</p>
              {nuclearHex ? (
                <Link
                  href={`/phuong-dong/que/${nuclearHex.slug}`}
                  className="font-heading text-lg font-bold text-jade hover:underline block mt-0.5"
                >
                  Quẻ {nuclearHex.number} · {nuclearHex.fullName}
                </Link>
              ) : null}
            </div>
          </div>

          {/* Dịch nghĩa đời thường & 2 cột Nên làm / Không nên làm */}
          <div className="rounded border border-metal/45 bg-bg p-4 sm:p-5 space-y-4">
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-metal">
                Dịch Nghĩa Đời Thường &amp; Lời Khuyên Hành Động
              </h2>
              <p className="text-base text-surface-text leading-[1.7]">
                {hex.giaiNghiaDoiThuong}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded border border-jade/55 bg-bg-elevated p-4 space-y-2.5">
                <h3 className="font-heading text-lg font-bold text-jade inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-jade shrink-0" aria-hidden="true" />
                  <span>Điều Nên Làm</span>
                </h3>
                <ul className="space-y-2 text-base text-surface-text leading-[1.7]">
                  {hex.nenLam.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-jade shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded border border-cinnabar/70 bg-bg-elevated p-4 space-y-2.5">
                <h3 className="font-heading text-lg font-bold text-cinnabar-text inline-flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-cinnabar-text shrink-0" aria-hidden="true" />
                  <span>Điều Không Nên Làm</span>
                </h3>
                <ul className="space-y-2 text-base text-surface-text leading-[1.7]">
                  {hex.khongNenLam.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-cinnabar shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 4 Khía Cạnh */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base pt-1">
              <div className="rounded border border-metal/30 bg-bg-elevated p-3.5 space-y-1">
                <p className="text-xs uppercase tracking-wider text-metal font-semibold">
                  Công Việc &amp; Sự Nghiệp
                </p>
                <p className="text-surface-text leading-[1.7]">{hex.khiaCanh.congViec}</p>
              </div>
              <div className="rounded border border-metal/30 bg-bg-elevated p-3.5 space-y-1">
                <p className="text-xs uppercase tracking-wider text-metal font-semibold">
                  Tài Chính &amp; Giao Dịch
                </p>
                <p className="text-surface-text leading-[1.7]">{hex.khiaCanh.taiChinh}</p>
              </div>
              <div className="rounded border border-metal/30 bg-bg-elevated p-3.5 space-y-1">
                <p className="text-xs uppercase tracking-wider text-metal font-semibold">
                  Tình Cảm &amp; Gia Đạo
                </p>
                <p className="text-surface-text leading-[1.7]">{hex.khiaCanh.tinhCam}</p>
              </div>
              <div className="rounded border border-metal/30 bg-bg-elevated p-3.5 space-y-1">
                <p className="text-xs uppercase tracking-wider text-metal font-semibold">
                  Sức Khỏe &amp; Dưỡng Sinh
                </p>
                <p className="text-surface-text leading-[1.7]">{hex.khiaCanh.sucKhoe}</p>
              </div>
            </div>
          </div>

          {/* Nguyên văn Kinh Dịch gốc: Lời Thoán, Đại Tượng & 6 Lời Hào */}
          {classical ? (
            <div className="halo-warm space-y-4">
              <h2 className="font-heading text-2xl font-bold text-surface-text border-b border-metal/30 pb-2">
                Nguyên Văn Kinh Dịch Gốc (Thoán Từ · Đại Tượng · Lục Hào)
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <article className="rounded border border-metal/45 bg-bg p-4 space-y-2">
                  <p className="text-xs uppercase tracking-wider text-metal font-semibold">
                    Lời Thoán (Quái Từ)
                  </p>
                  <p
                    lang="zh-Hant"
                    className="font-han text-xl font-bold text-gold tracking-wide"
                  >
                    {classical.thoan_tu.han}
                  </p>
                  <p className="text-sm italic text-text-muted">
                    {classical.thoan_tu.phien_am}
                  </p>
                  <p className="text-base font-medium text-surface-text leading-[1.7]">
                    {classical.thoan_tu.dich}
                  </p>
                  <p className="text-base text-text-muted leading-[1.7]">
                    {classical.thoan_tu.giai_thich}
                  </p>
                </article>

                <article className="rounded border border-metal/45 bg-bg p-4 space-y-2">
                  <p className="text-xs uppercase tracking-wider text-metal font-semibold">
                    Lời Đại Tượng (Tượng Truyện)
                  </p>
                  <p
                    lang="zh-Hant"
                    className="font-han text-xl font-bold text-gold tracking-wide"
                  >
                    {classical.dai_tuong.han}
                  </p>
                  <p className="text-sm italic text-text-muted">
                    {classical.dai_tuong.phien_am}
                  </p>
                  <p className="text-base font-medium text-surface-text leading-[1.7]">
                    {classical.dai_tuong.dich}
                  </p>
                  <p className="text-base text-text-muted leading-[1.7]">
                    {classical.dai_tuong.giai_thich}
                  </p>
                </article>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-heading text-xl font-bold text-metal">
                  Sáu Lời Hào Gốc (Từ Sơ Hào Lên Thượng Hào)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {classical.hao.map((line) => (
                    <article
                      key={line.vi_tri}
                      className="rounded border border-metal/35 bg-bg p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-lg font-bold text-surface-text">
                          Hào {line.vi_tri} · {line.ten}
                        </span>
                        <span
                          lang="zh-Hant"
                          className="font-han text-sm text-gold font-semibold"
                        >
                          {line.han.split('：')[0]}
                        </span>
                      </div>
                      <p lang="zh-Hant" className="font-han text-base font-semibold text-gold">
                        {line.han}
                      </p>
                      <p className="text-sm italic text-text-muted">{line.phien_am}</p>
                      <p className="text-base font-medium text-surface-text leading-[1.7]">
                        {line.dich}
                      </p>
                      <p className="text-base text-text-muted leading-[1.7]">
                        {line.giai_thich}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-metal/30">
            <Link
              href={`/phuong-dong/gieo-que?q=${hex.staticCode}`}
              className="touch-target inline-flex items-center px-5 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary text-sm font-medium"
            >
              Mở Quẻ {hex.shortName} Trên Bàn Gieo Đồng Tiền
            </Link>
            <p className="text-xs text-text-muted">
              Nội dung mang tính giải trí, tham khảo.
            </p>
          </div>
        </div>
      </AntiqueScrollCard>

      {/* Khung ứng dụng & Câu hỏi thường gặp */}
      <section className="rounded border border-metal/40 bg-bg-elevated p-5 sm:p-6 space-y-4">
        <h2 className="font-heading text-2xl font-bold text-surface-text">
          Phương Pháp Đọc Quẻ {hex.fullName} Trong Chu Dịch
        </h2>
        <p className="text-sm text-text-muted leading-relaxed">
          Trong phép bốc dịch bằng ba đồng tiền cổ, mỗi quẻ gồm sáu hào xếp từ dưới lên trên
          (Sơ hào đến Thượng hào). Khi quẻ {hex.fullName} xuất hiện ở dạng tĩnh (chuỗi sáu hào{' '}
          <span className="font-semibold text-surface-text">{hex.staticCode}</span>), trọng tâm luận giải nằm ở tượng quái{' '}
          {hex.upperTrigramLabel} trên {hex.lowerTrigramLabel} cùng nội dung{' '}
          {nuclearHex ? (
            <Link href={`/phuong-dong/que/${nuclearHex.slug}`} className="text-metal underline">
              Quẻ Hỗ {nuclearHex.fullName}
            </Link>
          ) : (
            'Quẻ Hỗ'
          )}
          . Nếu có hào động (giá trị 6 hoặc 9), hệ thống tự động áp dụng quy tắc Chu Hy để chỉ ra
          đúng Lời Hào hoặc Quẻ Biến cần lấy làm trọng tâm tại{' '}
          <Link href="/phuong-dong/gieo-que" className="text-metal underline">
            Bàn Gieo Quẻ Kinh Dịch
          </Link>
          .
        </p>

        {neighborHexagrams.length > 0 ? (
          <div className="space-y-2 pt-2 border-t border-metal/25">
            <p className="text-xs uppercase tracking-wider text-metal font-medium">
              Các Quẻ Cùng Thượng Quái {hex.upperTrigramLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {neighborHexagrams.slice(0, 5).map((item) => (
                <Link
                  key={item.slug}
                  href={`/phuong-dong/que/${item.slug}`}
                  className="touch-target inline-flex items-center px-3 py-1.5 rounded border border-metal/35 bg-bg text-xs text-surface-text hover:border-metal"
                >
                  Quẻ {item.number} · {item.fullName}
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        <div className="space-y-3 pt-2 border-t border-metal/25">
          <h3 className="font-heading text-lg font-bold text-metal">
            Câu Hỏi Thường Gặp Về Quẻ {hex.fullName}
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

      {/* Điều hướng Quẻ trước / Quẻ sau */}
      <div className="flex items-center justify-between gap-3">
        {prevHex ? (
          <Link
            href={`/phuong-dong/que/${prevHex.slug}`}
            className="touch-target inline-flex items-center px-4 py-2 rounded border border-metal/45 bg-bg-elevated text-xs sm:text-sm text-surface-text hover:border-metal"
          >
            ← Quẻ {prevHex.number}: {prevHex.fullName}
          </Link>
        ) : (
          <span />
        )}
        {nextHex ? (
          <Link
            href={`/phuong-dong/que/${nextHex.slug}`}
            className="touch-target inline-flex items-center px-4 py-2 rounded border border-metal/45 bg-bg-elevated text-xs sm:text-sm text-surface-text hover:border-metal"
          >
            Quẻ {nextHex.number}: {nextHex.fullName} →
          </Link>
        ) : null}
      </div>
    </section>
  );
}
