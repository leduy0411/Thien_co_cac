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
    title: `${zodiac.title} — Tính Cách, Ngũ Hành & Hợp Tuổi`,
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
  const tamHopTargets = zodiac.tamHopSlugs
    .map((s) => getZodiacBySlug(s))
    .filter((z): z is NonNullable<typeof z> => Boolean(z));

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <nav aria-label="Đường dẫn" className="text-xs text-text-muted flex items-center gap-2">
        <Link href="/phuong-dong" className="hover:text-surface-text underline">
          Sảnh Phương Đông
        </Link>
        <span>/</span>
        <span className="text-surface-text">{zodiac.title}</span>
      </nav>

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
                    Bản thảo chờ duyệt (noindex)
                  </span>
                ) : null}
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
                {zodiac.title}
              </h1>
              <p className="text-xs sm:text-sm text-text-muted">
                Phương vị: <strong className="text-surface-text">{zodiac.direction}</strong> · Khung
                giờ: <strong className="text-surface-text">{zodiac.hoursRange}</strong>
              </p>
            </div>

            <CinnabarSealStamp
              label={`CHI ${zodiac.chiName.toUpperCase()}`}
              subLabel="THẬP NHỊ"
            />
          </header>

          <div className="space-y-4 text-sm sm:text-base text-surface-text leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Tổng Quan Khí Chất
              </h2>
              <p>{zodiac.overview}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Tâm Tính &amp; Phong Thái
              </h2>
              <p>{zodiac.temperament}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Sở Trường Công Việc &amp; Học Thuật
              </h2>
              <p>{zodiac.careerAndCraft}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Lời Khuyên Cân Bằng
              </h2>
              <p>{zodiac.harmonyAdvice}</p>
            </div>
          </div>

          {/* Các năm Âm lịch tiêu biểu */}
          <div className="rounded border border-metal/35 bg-bg p-4 space-y-2">
            <h2 className="text-xs uppercase tracking-wider text-metal font-medium">
              Các Năm Âm Lịch Tiêu Biểu Thuộc Chi {zodiac.chiName}
            </h2>
            <div className="flex flex-wrap gap-2">
              {zodiac.sampleYears.map((yr) => (
                <span
                  key={yr}
                  className="px-2.5 py-1 rounded border border-metal/30 text-xs font-ritual text-surface-text"
                >
                  {yr}
                </span>
              ))}
            </div>
          </div>

          {/* Liên kết Hợp Tuổi chuẩn hóa thứ tự a <= b */}
          <div className="space-y-3 border-t border-metal/30 pt-5">
            <h2 className="font-heading text-xl font-bold text-surface-text">
              Quan Hệ Tam Hợp · Lục Hợp · Đối Xung
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              {tamHopTargets.map((target) => {
                const pairSlug = buildCanonicalEastPairSlug(
                  zodiac.slug,
                  target.slug
                )!;
                return (
                  <Link
                    key={target.slug}
                    href={`/phuong-dong/hop-tuoi/${pairSlug}`}
                    className="touch-target rounded border border-metal/40 bg-bg p-3 flex flex-col justify-between antique-hover-lift"
                  >
                    <span className="text-xs text-metal">Tam Hợp</span>
                    <span className="font-heading text-lg font-bold text-surface-text">
                      {zodiac.chiName} &amp; {target.chiName}
                    </span>
                  </Link>
                );
              })}

              {lucHopTarget ? (
                <Link
                  href={`/phuong-dong/hop-tuoi/${buildCanonicalEastPairSlug(
                    zodiac.slug,
                    lucHopTarget.slug
                  )}`}
                  className="touch-target rounded border border-metal/40 bg-bg p-3 flex flex-col justify-between antique-hover-lift"
                >
                  <span className="text-xs text-metal">Nhị Hợp (Lục Hợp)</span>
                  <span className="font-heading text-lg font-bold text-surface-text">
                    {zodiac.chiName} &amp; {lucHopTarget.chiName}
                  </span>
                </Link>
              ) : null}

              {xungTarget ? (
                <Link
                  href={`/phuong-dong/hop-tuoi/${buildCanonicalEastPairSlug(
                    zodiac.slug,
                    xungTarget.slug
                  )}`}
                  className="touch-target rounded border border-metal/40 bg-bg p-3 flex flex-col justify-between antique-hover-lift"
                >
                  <span className="text-xs text-accent-text">Lục Xung</span>
                  <span className="font-heading text-lg font-bold text-surface-text">
                    {zodiac.chiName} &amp; {xungTarget.chiName}
                  </span>
                </Link>
              ) : null}
            </div>
          </div>

          <p className="text-xs text-text-muted text-right">
            Nội dung mang tính giải trí, tham khảo.
          </p>
        </div>
      </AntiqueScrollCard>

      {/* Điều hướng nhanh 12 Con Giáp */}
      <div className="rounded border border-metal/35 bg-bg-elevated p-4 space-y-2.5">
        <p className="text-xs uppercase tracking-wider text-metal font-medium">
          Tra Cứu Nhanh 12 Địa Chi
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
