import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  TOOL_SHARE_META,
  buildSharePreviewSummary,
  isShareToolId,
} from '@/lib/share';
import { ShareRedirectClient } from '@/components/share/ShareRedirectClient';

function buildQueryStringFromSearchParams(
  sp: Record<string, string | string[] | undefined>
): string {
  const out = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    const str = Array.isArray(value) ? value[0] : value;
    if (typeof str === 'string' && str.trim().length > 0) {
      out.set(key, str.trim());
    }
  }
  return out.toString();
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ tool: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { tool } = await params;
  if (!isShareToolId(tool)) {
    return {
      title: 'Liên Kết Chia Sẻ Không Hợp Lệ',
      robots: { index: false, follow: false },
    };
  }

  const sp = await searchParams;
  const qs = buildQueryStringFromSearchParams(sp);
  const meta = TOOL_SHARE_META[tool];
  const summary = buildSharePreviewSummary({ ...sp, tool });

  const shareUrl = qs ? `/chia-se/${tool}?${qs}` : `/chia-se/${tool}`;
  const ogParams = new URLSearchParams(qs);
  ogParams.set('tool', tool);
  const ogImageUrl = `/og?${ogParams.toString()}`;

  return {
    title: `${summary.headline} | ${meta.toolName}`,
    description: summary.subtitle,
    robots: {
      index: false,
      follow: false,
    },
    alternates: {
      canonical: meta.toolPath,
    },
    openGraph: {
      type: 'website',
      url: shareUrl,
      title: summary.headline,
      description: summary.subtitle,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: summary.headline,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: summary.headline,
      description: summary.subtitle,
      images: [ogImageUrl],
    },
  };
}

export default async function ShareToolPage({
  params,
  searchParams,
}: {
  params: Promise<{ tool: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { tool } = await params;
  if (!isShareToolId(tool)) {
    notFound();
  }

  const sp = await searchParams;
  const qs = buildQueryStringFromSearchParams(sp);
  const meta = TOOL_SHARE_META[tool];
  const targetHref = qs ? `${meta.toolPath}?${qs}` : meta.toolPath;

  return (
    <section
      data-theme={meta.realm}
      className="flex-1 flex items-center justify-center bg-bg text-surface-text px-4 py-16"
    >
      <ShareRedirectClient targetHref={targetHref} toolName={meta.toolName} />
    </section>
  );
}
