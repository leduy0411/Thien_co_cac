import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  PLANET_NAMES_VI,
} from '@/lib/engines/astrology-engine';
import {
  buildCanonicalWestPairSlug,
  getAllSigns,
  getPublishedSignParams,
  getSignBySlug,
} from '@/lib/west-data';
import { PlanetGlyphSvg, SignGlyphSvg } from '@/components/west/AstroGlyphs';
import {
  FoldedMapCard,
  WEST_ELEMENT_LABELS,
  WEST_MODALITY_LABELS,
  WaxSealStamp,
} from '@/components/west/WestChartPrimitives';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildFaqPageJsonLd } from '@/lib/seo';

export function generateStaticParams(): Array<{ slug: string }> {
  return getPublishedSignParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) {
    return { title: 'Không Tìm Thấy Cung Hoàng Đạo', robots: { index: false } };
  }

  return {
    title: `Cung ${sign.nameVi} (${sign.nameLatin}) — Nguyên Tố & Tính Cách`,
    description: sign.summary,
    alternates: { canonical: `/phuong-tay/cung/${sign.slug}` },
    ...(sign.contentStatus === 'draft'
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default async function CungDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) {
    notFound();
  }

  const allSigns = getAllSigns();
  const trineA = allSigns[(sign.index + 4) % 12];
  const trineB = allSigns[(sign.index + 8) % 12];
  const opposite = allSigns[(sign.index + 6) % 12];

  const faqs = [
    {
      question: `Cung ${sign.nameVi} (${sign.nameLatin}) thuộc nguyên tố và phẩm chất nào?`,
      answer: `${sign.nameVi} từ ${sign.degreeStart}° đến ${sign.degreeEnd}° Hoàng Đạo (${sign.dateRangeLabel}), thuộc ${WEST_ELEMENT_LABELS[sign.element]}, phẩm chất ${WEST_MODALITY_LABELS[sign.modality]} và do ${PLANET_NAMES_VI[sign.rulerPlanetId]} chủ quản.`,
    },
    {
      question: `Cung ${sign.nameVi} tạo góc Tam Hợp (120°) và Đối Xung (180°) với cung nào?`,
      answer: `Trên vòng tròn 12 cung Hoàng Đạo, ${sign.nameVi} cùng nguyên tố Tam Hợp với ${trineA.nameVi} và ${trineB.nameVi}; đồng thời nằm ở trục Đối Xung bổ trợ với ${opposite.nameVi}.`,
    },
    {
      question: `Làm sao biết Mặt Trăng hoặc Cung Mọc của tôi có thuộc ${sign.nameVi} không?`,
      answer: `Cung Mặt Trời chỉ dựa vào ngày sinh, còn Mặt Trăng và Cung Mọc (Rising) đòi hỏi giờ sinh và tọa độ nơi sinh chính xác để lập Bản Đồ Sao Cá Nhân.`,
    },
  ];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Trang chủ', path: '/' },
    { name: 'Phương Tây', path: '/phuong-tay' },
    { name: `Cung ${sign.nameVi}`, path: `/phuong-tay/cung/${sign.slug}` },
  ]);
  const faqJsonLd = buildFaqPageJsonLd(faqs);

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />
      <nav aria-label="Đường dẫn" className="text-xs text-text-muted flex items-center gap-2">
        <Link href="/phuong-tay" className="hover:text-surface-text underline">
          Sảnh Phương Tây
        </Link>
        <span>/</span>
        <span className="text-surface-text">
          Cung {sign.nameVi} ({sign.nameLatin})
        </span>
      </nav>

      <FoldedMapCard>
        <div className="space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-metal/35 pb-5">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full border border-metal bg-bg flex items-center justify-center text-metal shrink-0">
                <SignGlyphSvg sign={sign.id} className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-accent-primary text-on-accent-primary text-xs font-medium">
                    {WEST_ELEMENT_LABELS[sign.element]}
                  </span>
                  <span className="px-2.5 py-0.5 rounded border border-metal/50 text-xs text-metal">
                    {WEST_MODALITY_LABELS[sign.modality]}
                  </span>
                  {sign.contentStatus === 'draft' ? (
                    <span className="px-2 py-0.5 rounded border border-accent-secondary text-[11px] text-accent-text">
                      Bản thảo chờ duyệt (noindex)
                    </span>
                  ) : null}
                </div>

                <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
                  Cung {sign.nameVi}{' '}
                  <span className="font-ritual text-metal text-2xl">
                    ({sign.nameLatin})
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-text-muted flex flex-wrap items-center gap-2">
                  <span>{sign.dateRangeLabel}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    Chủ tinh:{' '}
                    <PlanetGlyphSvg
                      planet={sign.rulerPlanetId}
                      className="w-3.5 h-3.5 text-metal inline"
                    />
                    <strong className="text-surface-text">
                      {PLANET_NAMES_VI[sign.rulerPlanetId]}
                    </strong>
                  </span>
                </p>
              </div>
            </div>

            <WaxSealStamp
              topText={sign.nameLatin.toUpperCase()}
              bottomText={`${sign.degreeStart}°–${sign.degreeEnd}°`}
            />
          </header>

          <div className="space-y-4 text-sm sm:text-base text-surface-text leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Tổng Quan Hoàng Đạo
              </h2>
              <p>{sign.summary}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Phẩm Chất Nổi Bật
              </h2>
              <p>{sign.strengths}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Điểm Cần Cân Bằng
              </h2>
              <p>{sign.caution}</p>
            </div>
          </div>

          <div className="space-y-3 border-t border-metal/30 pt-5">
            <h2 className="font-heading text-xl font-bold text-surface-text">
              Đối Chiếu Hợp Cung
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              {[trineA, trineB].map((t) => (
                <Link
                  key={t.slug}
                  href={`/phuong-tay/hop-cung/${buildCanonicalWestPairSlug(sign.slug, t.slug)}`}
                  className="touch-target rounded border border-metal/40 bg-bg p-3 antique-hover-lift"
                >
                  <span className="block text-xs text-metal">Tam Hợp (120°)</span>
                  <span className="font-heading text-lg font-bold text-surface-text">
                    {sign.nameVi} &amp; {t.nameVi}
                  </span>
                </Link>
              ))}
              <Link
                href={`/phuong-tay/hop-cung/${buildCanonicalWestPairSlug(sign.slug, opposite.slug)}`}
                className="touch-target rounded border border-metal/40 bg-bg p-3 antique-hover-lift"
              >
                <span className="block text-xs text-accent-text">Đối Xung (180°)</span>
                <span className="font-heading text-lg font-bold text-surface-text">
                  {sign.nameVi} &amp; {opposite.nameVi}
                </span>
              </Link>
            </div>
          </div>

          <p className="text-xs text-text-muted text-right">
            Nội dung mang tính giải trí, tham khảo.
          </p>
        </div>
      </FoldedMapCard>

      <section className="rounded border border-metal/40 bg-bg-elevated p-5 sm:p-6 space-y-4">
        <h2 className="font-heading text-2xl font-bold text-surface-text">
          Vai Trò Của Cung {sign.nameVi} Trong Bản Đồ Sao Cá Nhân
        </h2>
        <p className="text-sm text-text-muted leading-relaxed">
          Bên cạnh Cung Mặt Trời quen thuộc, năng lượng của {sign.nameVi} ({sign.nameLatin}) còn
          biểu hiện rõ nét khi đóng vai trò là Cung Mặt Trăng (đời sống cảm xúc), Cung Mọc
          (diện mạo tiếp xúc thế giới) hoặc đỉnh các Nhà trong{' '}
          <Link href="/phuong-tay/ban-do-sao" className="text-accent-text underline">
            Bản Đồ Sao Natal Chart
          </Link>
          . Bạn cũng có thể đối chiếu tương tác giữa hai bản đồ sao cá nhân tại công cụ{' '}
          <Link href="/phuong-tay/hop-doi" className="text-accent-text underline">
            Hợp Đôi Synastry
          </Link>{' '}
          hoặc theo dõi chuyển động của {PLANET_NAMES_VI[sign.rulerPlanetId]} trên{' '}
          <Link href="/phuong-tay/lich-thien-van" className="text-accent-text underline">
            Lịch Thiên Văn
          </Link>
          .
        </p>

        <div className="space-y-3 pt-2 border-t border-metal/25">
          <h3 className="font-heading text-lg font-bold text-metal">
            Câu Hỏi Thường Gặp Về Cung {sign.nameVi}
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

      <div className="rounded border border-metal/35 bg-bg-elevated p-4 space-y-2.5">
        <p className="text-xs uppercase tracking-wider text-metal font-medium">
          12 Cung Hoàng Đạo
        </p>
        <div className="flex flex-wrap gap-2">
          {allSigns.map((item) => (
            <Link
              key={item.slug}
              href={`/phuong-tay/cung/${item.slug}`}
              className={`touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-medium ${
                item.slug === sign.slug
                  ? 'border-metal bg-accent-primary text-on-accent-primary'
                  : 'border-metal/35 bg-bg text-surface-text hover:border-metal'
              }`}
            >
              <SignGlyphSvg sign={item.id} className="w-3.5 h-3.5" />
              <span>{item.nameVi}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
