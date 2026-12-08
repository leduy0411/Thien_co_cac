import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  getPublishedWestPairParams,
  resolveWestPairSlug,
} from '@/lib/west-data';
import { SignGlyphSvg } from '@/components/west/AstroGlyphs';
import {
  FoldedMapCard,
  WaxSealStamp,
} from '@/components/west/WestChartPrimitives';

export function generateStaticParams(): Array<{ pair: string }> {
  return getPublishedWestPairParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair } = await params;
  const resolved = resolveWestPairSlug(pair);

  if (resolved.kind === 'not-found') {
    return { title: 'Không Tìm Thấy Cặp Cung', robots: { index: false } };
  }

  if (resolved.kind === 'redirect') {
    return {
      alternates: { canonical: `/phuong-tay/hop-cung/${resolved.canonicalPairSlug}` },
      robots: { index: false },
    };
  }

  const { entry } = resolved;
  return {
    title: `Hợp Cung ${entry.nameA} & ${entry.nameB} — ${entry.aspectLabel}`,
    description: entry.summary,
    alternates: { canonical: `/phuong-tay/hop-cung/${entry.pairSlug}` },
    ...(entry.contentStatus === 'draft'
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default async function HopCungPairPage({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await params;
  const resolved = resolveWestPairSlug(pair);

  if (resolved.kind === 'not-found') {
    notFound();
  }

  if (resolved.kind === 'redirect') {
    permanentRedirect(`/phuong-tay/hop-cung/${resolved.canonicalPairSlug}`);
  }

  const { entry, signA, signB } = resolved;

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <nav aria-label="Đường dẫn" className="text-xs text-text-muted flex items-center gap-2">
        <Link href="/phuong-tay" className="hover:text-surface-text underline">
          Sảnh Phương Tây
        </Link>
        <span>/</span>
        <span className="text-surface-text">
          {entry.nameA} &amp; {entry.nameB}
        </span>
      </nav>

      <FoldedMapCard>
        <div className="space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-metal/35 pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-accent-primary text-on-accent-primary text-xs font-medium">
                  {entry.aspectLabel}
                </span>
                <span className="px-2.5 py-0.5 rounded border border-metal/50 text-xs text-metal">
                  {entry.elementsLabel}
                </span>
                {entry.contentStatus === 'draft' ? (
                  <span className="px-2.5 py-0.5 rounded border border-accent-secondary text-[11px] text-accent-text">
                    Bản thảo chờ duyệt (noindex)
                  </span>
                ) : null}
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
                Tương Hợp {entry.nameA} &amp; {entry.nameB}
              </h1>
              <p className="text-sm text-text-muted">
                Điểm hài hòa Hoàng Đạo tham khảo:{' '}
                <strong className="font-ritual text-metal">
                  {entry.harmonyScore}/100
                </strong>
              </p>
            </div>

            <WaxSealStamp topText="ASPECT" bottomText={`${entry.harmonyScore}/100`} />
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href={`/phuong-tay/cung/${signA.slug}`}
              className="rounded border border-metal/40 bg-bg p-4 flex items-center gap-3 antique-hover-lift"
            >
              <SignGlyphSvg sign={signA.id} className="w-7 h-7 text-metal shrink-0" />
              <div>
                <h2 className="font-heading text-xl font-bold text-surface-text">
                  {signA.nameVi} ({signA.nameLatin})
                </h2>
                <p className="text-xs text-text-muted">{signA.dateRangeLabel}</p>
              </div>
            </Link>

            <Link
              href={`/phuong-tay/cung/${signB.slug}`}
              className="rounded border border-metal/40 bg-bg p-4 flex items-center gap-3 antique-hover-lift"
            >
              <SignGlyphSvg sign={signB.id} className="w-7 h-7 text-metal shrink-0" />
              <div>
                <h2 className="font-heading text-xl font-bold text-surface-text">
                  {signB.nameVi} ({signB.nameLatin})
                </h2>
                <p className="text-xs text-text-muted">{signB.dateRangeLabel}</p>
              </div>
            </Link>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-surface-text leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Góc Chiếu &amp; Tương Tác Nguyên Tố
              </h2>
              <p>{entry.summary}</p>
            </div>
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Gợi Ý Đồng Hành
              </h2>
              <p>{entry.advice}</p>
            </div>
          </div>

          <p className="text-xs text-text-muted text-right border-t border-metal/25 pt-4">
            Nội dung mang tính giải trí, tham khảo.
          </p>
        </div>
      </FoldedMapCard>
    </section>
  );
}
