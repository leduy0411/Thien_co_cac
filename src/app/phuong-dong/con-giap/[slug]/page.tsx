import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  buildCanonicalEastPairSlug,
  getAllZodiacs,
  getPublishedZodiacParams,
  getZodiacBySlug,
} from '@/lib/east-data';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
  NGU_HANH_LABELS,
} from '@/components/east/EastScrollPrimitives';
import { ZodiacBirthLookup } from '@/components/east/ZodiacBirthLookup';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildFaqPageJsonLd } from '@/lib/seo';

const TAM_HOP_SET_LABELS: Record<number, string> = {
  0: 'Bộ Thân – Tý – Thìn (Thủy cục)',
  1: 'Bộ Tỵ – Dậu – Sửu (Kim cục)',
  2: 'Bộ Dần – Ngọ – Tuất (Hỏa cục)',
  3: 'Bộ Hợi – Mão – Mùi (Mộc cục)',
};

const TU_HANH_XUNG_SET_LABELS: Record<number, string> = {
  0: 'Bộ Tý – Ngọ – Mão – Dậu',
  1: 'Bộ Thìn – Tuất – Sửu – Mùi',
  2: 'Bộ Dần – Thân – Tỵ – Hợi',
};

export function generateStaticParams(): Array<{ slug: string }> {
  return getPublishedZodiacParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const zodiac = getZodiacBySlug(slug);
  if (!zodiac) {
    return {
      title: 'Không Tìm Thấy Con Giáp',
      robots: { index: false },
    };
  }

  return {
    title: `${zodiac.title} — Tính Cách, 5 Nạp Âm, Hợp Tuổi & Tra Cứu Ngày Sinh`,
    description: zodiac.overview,
    alternates: {
      canonical: `/phuong-dong/con-giap/${zodiac.slug}`,
    },
    ...(zodiac.contentStatus === 'draft'
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default async function ConGiapDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const zodiac = getZodiacBySlug(slug);
  if (!zodiac) {
    notFound();
  }

  const allZodiacs = getAllZodiacs();
  const lucHopTarget = getZodiacBySlug(zodiac.lucHopSlug);
  const xungTarget = getZodiacBySlug(zodiac.tuongXungSlug);
  const lucHaiTarget = getZodiacBySlug(zodiac.lucHaiSlug);
  const tamHopTargets = zodiac.tamHopSlugs
    .map((s) => getZodiacBySlug(s))
    .filter((z): z is NonNullable<typeof z> => Boolean(z));
  const tuHanhXungTargets = zodiac.tuHanhXungSlugs
    .map((s) => getZodiacBySlug(s))
    .filter((z): z is NonNullable<typeof z> => Boolean(z))
    .sort((a, b) => {
      const aDirect = a.slug === xungTarget?.slug ? 0 : 1;
      const bDirect = b.slug === xungTarget?.slug ? 0 : 1;
      return aDirect - bDirect;
    });
  const tamHopSetLabel = TAM_HOP_SET_LABELS[zodiac.chiIndex % 4];
  const tuHanhXungSetLabel = TU_HANH_XUNG_SET_LABELS[zodiac.chiIndex % 3];

  const faqs = [
    {
      question: `Tuổi ${zodiac.chiName} (${zodiac.animalName}) thuộc hành gì và gồm mấy Nạp Âm?`,
      answer: `Tuổi ${zodiac.chiName} mang bản khí ${NGU_HANH_LABELS[zodiac.element]} (${zodiac.polarity === 'duong' ? 'Dương Chi' : 'Âm Chi'}), gồm 5 nhánh Nạp Âm riêng biệt là ${zodiac.fiveNapAm.map((n) => `${n.canChi} (${n.napAmName})`).join(', ')}.`,
    },
    {
      question: `Tuổi ${zodiac.chiName} Tam Hợp, Lục Hợp và Tứ Hành Xung với những tuổi nào?`,
      answer: `Tuổi ${zodiac.chiName} hợp Tam Hợp với ${tamHopTargets.map((t) => `tuổi ${t.chiName}`).join(' và ')}, Nhị Hợp (Lục Hợp) với ${lucHopTarget ? `tuổi ${lucHopTarget.chiName}` : 'tuổi bản hợp'}; thuộc nhóm Tứ Hành Xung cùng ${tuHanhXungTargets.map((t) => `tuổi ${t.chiName}`).join(', ')} và Lục Hại với ${lucHaiTarget ? `tuổi ${lucHaiTarget.chiName}` : 'tuổi tương hại'}.`,
    },
    {
      question: `Sinh vào tháng 1 Dương lịch có tính là tuổi ${zodiac.chiName} không?`,
      answer: `Tuổi con giáp đổi tại mùng 1 Tết Âm lịch, nên người sinh vào tháng 1 hoặc đầu tháng 2 Dương lịch trước giao thừa Tết sẽ tính theo con giáp của năm Âm lịch trước. Bạn hãy nhập ngày sinh vào ô tra cứu đầu trang để hệ thống xác định chính xác.`,
    },
  ];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Đại sảnh', path: '/' },
    { name: '12 Con Giáp', path: '/phuong-dong/con-giap' },
    { name: zodiac.title, path: `/phuong-dong/con-giap/${zodiac.slug}` },
  ]);
  const faqJsonLd = buildFaqPageJsonLd(faqs);

  const staticSixSections = (
    <AntiqueScrollCard>
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-metal/35 pb-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-xs font-medium">
                {NGU_HANH_LABELS[zodiac.element]}
              </span>
              <span className="px-2.5 py-0.5 rounded border border-metal/50 text-xs text-metal">
                {zodiac.polarity === 'duong' ? 'Dương Chi' : 'Âm Chi'}
              </span>
              {zodiac.contentStatus === 'draft' ? (
                <span className="px-2.5 py-0.5 rounded border border-accent-primary/60 text-[11px] text-accent-text">
                  Bản thảo đang hiệu đính
                </span>
              ) : null}
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
              {zodiac.title}
            </h1>
            <p className="text-xs sm:text-sm text-text-muted">
              Phương vị: <strong className="text-surface-text">{zodiac.direction}</strong> · Khung
              giờ bản mệnh: <strong className="text-surface-text">{zodiac.hoursRange}</strong>
            </p>
          </div>

          <CinnabarSealStamp
            label={`CHI ${zodiac.chiName.toUpperCase()}`}
            subLabel="THẬP NHỊ"
          />
        </header>

        {/* 4 Mục luận giải cốt lõi (vùng đọc >= 16px, line-height 1.7) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-base text-surface-text leading-[1.7]">
          <article className="rounded border border-metal/35 bg-bg p-4 sm:p-5 space-y-2.5">
            <p className="text-xs uppercase tracking-wider text-metal font-medium">
              Mục 1 · Cốt Cách
            </p>
            <h2 className="font-heading text-xl font-bold text-surface-text">
              Tổng Quan &amp; Cốt Cách Tuổi {zodiac.chiName}
            </h2>
            <p>{zodiac.overview}</p>
            <p className="text-text-muted text-base leading-[1.7]">{zodiac.temperament}</p>
          </article>

          <article className="rounded border border-metal/35 bg-bg p-4 sm:p-5 space-y-2.5">
            <p className="text-xs uppercase tracking-wider text-metal font-medium">
              Mục 2 · Công Danh
            </p>
            <h2 className="font-heading text-xl font-bold text-surface-text">
              Sự Nghiệp &amp; Tài Lộc
            </h2>
            <p>{zodiac.careerAndCraft}</p>
            <p className="text-text-muted text-base leading-[1.7]">
              <strong className="text-metal">Điểm cân bằng:</strong> {zodiac.harmonyAdvice}
            </p>
          </article>

          <article className="rounded border border-metal/35 bg-bg p-4 sm:p-5 space-y-2.5">
            <p className="text-xs uppercase tracking-wider text-metal font-medium">
              Mục 3 · Nhân Duyên
            </p>
            <h2 className="font-heading text-xl font-bold text-surface-text">
              Tình Duyên &amp; Gia Đạo
            </h2>
            <p>{zodiac.loveAndFamily}</p>
          </article>

          <article className="rounded border border-metal/35 bg-bg p-4 sm:p-5 space-y-2.5">
            <p className="text-xs uppercase tracking-wider text-metal font-medium">
              Mục 4 · Dưỡng Sinh
            </p>
            <h2 className="font-heading text-xl font-bold text-surface-text">
              Sức Khỏe &amp; Dưỡng Sinh
            </h2>
            <p>{zodiac.healthAndWellness}</p>
          </article>
        </div>

        {/* Mục 5: Tam Hợp, Lục Hợp (link chuyển trang con giáp) & Tứ Hành Xung, Lục Hại */}
        <div className="space-y-4 border-t border-metal/30 pt-5">
          <div>
            <p className="text-xs uppercase tracking-wider text-metal font-medium">
              Mục 5 · Tương Tác Địa Chi
            </p>
            <h2 className="font-heading text-2xl font-bold text-surface-text mt-0.5">
              Tam Hợp · Lục Hợp &amp; Tứ Hành Xung · Lục Hại
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cột trái: Nhóm Tuổi Cát Hợp (2 khối: Tam Hợp & Lục Hợp) */}
            <div className="rounded border border-[#8fc1a9]/50 bg-bg p-4 sm:p-5 space-y-4">
              <p className="text-xs uppercase tracking-wider text-[#b8e2cd] font-semibold border-b border-[#8fc1a9]/25 pb-2">
                Nhóm Tuổi Cát Hợp
              </p>

              {/* Khối 1: Tam Hợp */}
              <div className="rounded border border-metal/30 bg-bg-elevated/70 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs font-semibold text-[#b8e2cd]">
                    Tam Hợp
                  </span>
                  <span className="text-[11px] text-text-muted">
                    {tamHopSetLabel}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tamHopTargets.map((target) => (
                    <Link
                      key={target.slug}
                      href={`/phuong-dong/con-giap/${target.slug}`}
                      className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#8fc1a9]/45 bg-bg text-xs sm:text-sm font-medium text-surface-text antique-hover-lift hover:border-[#8fc1a9]"
                    >
                      <span>
                        Tuổi {target.chiName} ({target.animalName})
                      </span>
                      <span className="text-[#b8e2cd]" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Khối 2: Lục Hợp (Nhị Hợp) */}
              {lucHopTarget ? (
                <div className="rounded border border-metal/30 bg-bg-elevated/70 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold text-metal">
                      Lục Hợp (Nhị Hợp)
                    </span>
                    <span className="text-[11px] text-text-muted">
                      Cặp Địa Chi tương hợp âm dương
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/phuong-dong/con-giap/${lucHopTarget.slug}`}
                      className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-metal/55 bg-bg text-xs sm:text-sm font-medium text-surface-text antique-hover-lift hover:border-metal"
                    >
                      <span>
                        Tuổi {lucHopTarget.chiName} ({lucHopTarget.animalName})
                      </span>
                      <span className="text-metal" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Cột phải: Nhóm Cần Dung Hòa (2 khối: Tứ Hành Xung & Lục Hại) */}
            <div className="rounded border border-accent-primary/65 bg-bg p-4 sm:p-5 space-y-4">
              <p className="text-xs uppercase tracking-wider text-accent-text font-semibold border-b border-accent-primary/30 pb-2">
                Nhóm Cần Dung Hòa
              </p>

              {/* Khối 1: Tứ Hành Xung */}
              <div className="rounded border border-metal/30 bg-bg-elevated/70 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs font-semibold text-accent-text">
                    Tứ Hành Xung
                  </span>
                  <span className="text-[11px] text-text-muted">
                    {tuHanhXungSetLabel}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tuHanhXungTargets.map((target) => {
                    const isDirectClash = target.slug === xungTarget?.slug;
                    return (
                      <Link
                        key={target.slug}
                        href={`/phuong-dong/con-giap/${target.slug}`}
                        className={`touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs sm:text-sm font-medium text-surface-text antique-hover-lift ${
                          isDirectClash
                            ? 'border-accent-primary/80 bg-accent-primary/15 hover:border-accent-primary'
                            : 'border-metal/40 bg-bg hover:border-metal'
                        }`}
                      >
                        <span>
                          Tuổi {target.chiName} ({target.animalName})
                        </span>
                        {isDirectClash ? (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent-primary/25 border border-accent-primary/60 text-accent-text font-semibold">
                            Lục Xung
                          </span>
                        ) : null}
                        <span className="text-accent-text" aria-hidden="true">
                          →
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Khối 2: Lục Hại */}
              {lucHaiTarget ? (
                <div className="rounded border border-metal/30 bg-bg-elevated/70 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold text-accent-text">
                      Lục Hại
                    </span>
                    <span className="text-[11px] text-text-muted">
                      Cần nhường nhịn khi phối hợp
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/phuong-dong/con-giap/${lucHaiTarget.slug}`}
                      className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-metal/40 bg-bg text-xs sm:text-sm font-medium text-surface-text antique-hover-lift hover:border-accent-primary/70"
                    >
                      <span>
                        Tuổi {lucHaiTarget.chiName} ({lucHaiTarget.animalName})
                      </span>
                      <span className="text-accent-text" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Liên kết đối chiếu cặp hợp tuổi chi tiết */}
          {lucHopTarget ? (
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted pt-1">
              <span>Đối chiếu cặp tuổi nhanh:</span>
              {tamHopTargets.map((target) => (
                <Link
                  key={`pair-${target.slug}`}
                  href={`/phuong-dong/hop-tuoi/${buildCanonicalEastPairSlug(zodiac.slug, target.slug)}`}
                  className="text-metal underline hover:text-surface-text"
                >
                  {zodiac.chiName} – {target.chiName}
                </Link>
              ))}
              <Link
                href={`/phuong-dong/hop-tuoi/${buildCanonicalEastPairSlug(zodiac.slug, lucHopTarget.slug)}`}
                className="text-metal underline hover:text-surface-text"
              >
                {zodiac.chiName} – {lucHopTarget.chiName}
              </Link>
            </div>
          ) : null}
        </div>

        <p className="text-xs text-text-muted text-right">
          Nội dung mang tính giải trí, tham khảo.
        </p>
      </div>
    </AntiqueScrollCard>
  );

  return (
    <section className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />

      <nav aria-label="Đường dẫn" className="text-xs text-text-muted flex items-center gap-2">
        <Link href="/" className="hover:text-surface-text underline">
          Đại Sảnh
        </Link>
        <span>/</span>
        <Link href="/phuong-dong/con-giap" className="hover:text-surface-text underline">
          12 Con Giáp
        </Link>
        <span>/</span>
        <span className="text-surface-text">{zodiac.title}</span>
      </nav>

      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="rounded border border-metal/40 bg-bg-elevated p-6 text-center text-sm text-text-muted">
              Đang tải biểu mẫu tra cứu cá nhân hóa tuổi {zodiac.chiName}...
            </div>
            {staticSixSections}
          </div>
        }
      >
        <ZodiacBirthLookup
          chiIndex={zodiac.chiIndex}
          slug={zodiac.slug}
          chiName={zodiac.chiName}
          animalName={zodiac.animalName}
          baseElement={zodiac.element}
          fiveNapAm={zodiac.fiveNapAm}
        >
          {staticSixSections}
        </ZodiacBirthLookup>
      </Suspense>

      {/* Khung Hỏi Đáp chuẩn SEO */}
      <section className="rounded border border-metal/40 bg-bg-elevated p-5 sm:p-6 space-y-4">
        <h2 className="font-heading text-2xl font-bold text-surface-text">
          Câu Hỏi Thường Gặp Về Tuổi {zodiac.chiName}
        </h2>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div key={faq.question} className="space-y-1">
              <h3 className="text-sm font-semibold text-surface-text">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Điều hướng nhanh 12 Con Giáp */}
      <div className="rounded border border-metal/35 bg-bg-elevated p-4 space-y-2.5">
        <p className="text-xs uppercase tracking-wider text-metal font-medium">
          Tra Cứu Nhanh 12 Con Giáp
        </p>
        <div className="flex flex-wrap gap-2">
          {allZodiacs.map((item) => (
            <Link
              key={item.slug}
              href={`/phuong-dong/con-giap/${item.slug}`}
              className={`touch-target inline-flex items-center px-3 py-1.5 rounded border text-xs font-medium ${
                item.slug === zodiac.slug
                  ? 'border-metal bg-accent-primary text-on-accent-primary'
                  : 'border-metal/35 bg-bg text-surface-text hover:border-metal'
              }`}
            >
              Tuổi {item.chiName}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
