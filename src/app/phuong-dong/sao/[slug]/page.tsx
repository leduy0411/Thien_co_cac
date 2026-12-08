import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAllStars14,
  getPublishedStarParams,
  getStarBySlug,
} from '@/lib/east-data';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
  NGU_HANH_LABELS,
} from '@/components/east/EastScrollPrimitives';

export function generateStaticParams(): Array<{ slug: string }> {
  return getPublishedStarParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const star = getStarBySlug(slug);
  if (!star) {
    return {
      title: 'Không Tìm Thấy Chính Tinh',
      robots: { index: false },
    };
  }

  return {
    title: `Sao ${star.name} Trong Tử Vi — Tính Chất & Vai Trò Các Cung`,
    description: `${star.name} (${star.archetype}): ${star.summary}`,
    alternates: {
      canonical: `/phuong-dong/sao/${star.slug}`,
    },
    ...(star.contentStatus === 'draft'
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

const GROUP_LABELS = {
  'bac-dau': 'Chòm Bắc Đẩu',
  'nam-dau': 'Chòm Nam Đẩu',
  'trung-thien': 'Nhật Nguyệt Trung Thiên',
} as const;

export default async function SaoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const star = getStarBySlug(slug);
  if (!star) {
    notFound();
  }

  const allStars = getAllStars14();

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <nav aria-label="Đường dẫn" className="text-xs text-text-muted flex items-center gap-2">
        <Link href="/phuong-dong" className="hover:text-surface-text underline">
          Sảnh Phương Đông
        </Link>
        <span>/</span>
        <Link href="/phuong-dong/tu-vi" className="hover:text-surface-text underline">
          Lá Số Tử Vi
        </Link>
        <span>/</span>
        <span className="text-surface-text">Sao {star.name}</span>
      </nav>

      <AntiqueScrollCard>
        <div className="space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-metal/35 pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-xs font-medium">
                  {NGU_HANH_LABELS[star.element]}
                </span>
                <span className="px-2.5 py-0.5 rounded border border-metal/50 text-xs text-metal">
                  {GROUP_LABELS[star.group]} ·{' '}
                  {star.polarity === 'duong' ? 'Dương Tinh' : 'Âm Tinh'}
                </span>
                {star.contentStatus === 'draft' ? (
                  <span className="px-2.5 py-0.5 rounded border border-accent-primary/60 text-[11px] text-accent-text">
                    Bản thảo chờ duyệt (noindex)
                  </span>
                ) : null}
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
                Chính Tinh {star.name}
              </h1>
              <p className="text-sm text-metal font-medium">{star.archetype}</p>
            </div>

            <CinnabarSealStamp label={star.name.toUpperCase()} subLabel="CHÍNH TINH" />
          </header>

          <div className="space-y-4 text-sm sm:text-base text-surface-text leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Bản Chất &amp; Khí Tượng
              </h2>
              <p>{star.summary}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Điểm Sáng Khi Đắc Địa
              </h2>
              <p>{star.strengths}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Lưu Ý Khi Gặp Sát Tinh / Lạc Hãm
              </h2>
              <p>{star.caution}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Vai Trò Tại Các Cung
              </h2>
              <p>{star.palaceRole}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-metal/30">
            <Link
              href="/phuong-dong/tu-vi"
              className="touch-target inline-flex items-center px-5 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary text-sm font-medium"
            >
              Lập Lá Số Tử Vi Xem Vị Trí {star.name}
            </Link>
            <p className="text-xs text-text-muted">
              Nội dung mang tính giải trí, tham khảo.
            </p>
          </div>
        </div>
      </AntiqueScrollCard>

      <div className="rounded border border-metal/35 bg-bg-elevated p-4 space-y-2.5">
        <p className="text-xs uppercase tracking-wider text-metal font-medium">
          Tra Cứu 14 Chính Tinh Tử Vi
        </p>
        <div className="flex flex-wrap gap-2">
          {allStars.map((item) => (
            <Link
              key={item.slug}
              href={`/phuong-dong/sao/${item.slug}`}
              className={`touch-target inline-flex items-center px-3 py-1.5 rounded border text-xs font-medium ${
                item.slug === star.slug
                  ? 'border-metal bg-accent-primary text-on-accent-primary'
                  : 'border-metal/35 bg-bg text-surface-text hover:border-metal'
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
