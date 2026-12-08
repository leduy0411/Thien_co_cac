import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  getPublishedEastPairParams,
  resolveEastPairSlug,
} from '@/lib/east-data';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
  NGU_HANH_LABELS,
} from '@/components/east/EastScrollPrimitives';

export function generateStaticParams(): Array<{ pair: string }> {
  return getPublishedEastPairParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair } = await params;
  const resolved = resolveEastPairSlug(pair);

  if (resolved.kind === 'not-found') {
    return {
      title: 'Không Tìm Thấy Cặp Tuổi',
      robots: { index: false },
    };
  }

  if (resolved.kind === 'redirect') {
    return {
      alternates: {
        canonical: `/phuong-dong/hop-tuoi/${resolved.canonicalPairSlug}`,
      },
      robots: { index: false },
    };
  }

  const { entry } = resolved;
  return {
    title: ` Xem Hợp Tuổi ${entry.nameA} Và ${entry.nameB} — ${entry.relationLabel}`,
    description: entry.summary,
    alternates: {
      canonical: `/phuong-dong/hop-tuoi/${entry.pairSlug}`,
    },
    ...(entry.contentStatus === 'draft'
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default async function HopTuoiPairPage({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await params;
  const resolved = resolveEastPairSlug(pair);

  if (resolved.kind === 'not-found') {
    notFound();
  }

  // Thứ tự ngược (a > b) chuyển hướng vĩnh viễn 308 về bản chuẩn (a <= b) theo đặc tả mục 3
  if (resolved.kind === 'redirect') {
    permanentRedirect(`/phuong-dong/hop-tuoi/${resolved.canonicalPairSlug}`);
  }

  const { entry, zodiacA, zodiacB } = resolved;

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <nav aria-label="Đường dẫn" className="text-xs text-text-muted flex items-center gap-2">
        <Link href="/phuong-dong" className="hover:text-surface-text underline">
          Sảnh Phương Đông
        </Link>
        <span>/</span>
        <span className="text-surface-text">
          Hợp Tuổi {entry.nameA} &amp; {entry.nameB}
        </span>
      </nav>

      <AntiqueScrollCard>
        <div className="space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-metal/35 pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-xs font-medium">
                  {entry.relationLabel}
                </span>
                <span className="px-2.5 py-0.5 rounded border border-metal/50 text-xs text-metal">
                  {entry.elementRelationLabel}
                </span>
                {entry.contentStatus === 'draft' ? (
                  <span className="px-2.5 py-0.5 rounded border border-accent-primary/60 text-[11px] text-accent-text">
                    Bản thảo chờ duyệt (noindex)
                  </span>
                ) : null}
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
                Tương Hợp Tuổi {entry.nameA} &amp; Tuổi {entry.nameB}
              </h1>
              <p className="text-sm text-text-muted">
                Chỉ số hòa hợp Địa Chi – Ngũ Hành tham khảo:{' '}
                <strong className="font-ritual text-metal">
                  {entry.harmonyScore}/100
                </strong>
              </p>
            </div>

            <CinnabarSealStamp label="NHÂN DUYÊN" subLabel="ĐỐI CHIẾU" />
          </header>

          {/* Thẻ so sánh 2 tuổi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href={`/phuong-dong/con-giap/${zodiacA.slug}`}
              className="rounded border border-metal/40 bg-bg p-4 space-y-1 antique-hover-lift"
            >
              <p className="text-xs text-metal">Địa Chi Thứ Nhất</p>
              <h2 className="font-heading text-xl font-bold text-surface-text">
                {zodiacA.title}
              </h2>
              <p className="text-xs text-text-muted">
                {NGU_HANH_LABELS[zodiacA.element]} · Phương {zodiacA.direction}
              </p>
            </Link>

            <Link
              href={`/phuong-dong/con-giap/${zodiacB.slug}`}
              className="rounded border border-metal/40 bg-bg p-4 space-y-1 antique-hover-lift"
            >
              <p className="text-xs text-metal">Địa Chi Thứ Hai</p>
              <h2 className="font-heading text-xl font-bold text-surface-text">
                {zodiacB.title}
              </h2>
              <p className="text-xs text-text-muted">
                {NGU_HANH_LABELS[zodiacB.element]} · Phương {zodiacB.direction}
              </p>
            </Link>
          </div>

          {/* Luận giải gốc */}
          <div className="space-y-4 text-sm sm:text-base text-surface-text leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Cục Diện Địa Chi &amp; Bản Khí Ngũ Hành
              </h2>
              <p>{entry.summary}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Gợi Ý Dung Hòa &amp; Đồng Hành
              </h2>
              <p>{entry.advice}</p>
            </div>
          </div>

          <p className="text-xs text-text-muted text-right border-t border-metal/25 pt-4">
            Nội dung mang tính giải trí, tham khảo.
          </p>
        </div>
      </AntiqueScrollCard>
    </section>
  );
}
