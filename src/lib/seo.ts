import type { Metadata } from 'next';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      const parsed = new URL(raw);
      return parsed.origin;
    } catch {
      // Dự phòng localhost khi biến môi trường chưa hợp lệ
    }
  }
  return 'http://localhost:3000';
}

export function buildAbsoluteUrl(pathname: string): string {
  const base = getSiteUrl().replace(/\/+$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${base}${cleanPath}`;
}

export interface PageMetadataInput {
  title: string;
  description: string;
  canonicalPath: string;
  noIndex?: boolean;
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical: input.canonicalPath,
    },
    ...(input.noIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph: {
      type: 'website',
      title: input.title,
      description: input.description,
      url: input.canonicalPath,
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: readonly BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.path),
    })),
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function buildFaqPageJsonLd(faqs: readonly FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export interface WebAppJsonLdInput {
  name: string;
  description: string;
  path: string;
  category?: string;
}

export function buildWebApplicationJsonLd(input: WebAppJsonLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: input.name,
    description: input.description,
    url: buildAbsoluteUrl(input.path),
    applicationCategory: input.category ?? 'UtilitiesApplication',
    operatingSystem: 'All',
    inLanguage: 'vi',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'VND',
    },
  };
}
