import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

/**
 * Quy tắc robots.txt theo mục 3:
 * KHÔNG chặn /og và /chia-se để crawler mạng xã hội lấy được ảnh preview.
 * Các trang này kiểm soát không lập chỉ mục bằng noindex (metadata / header X-Robots-Tag).
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl().replace(/\/+$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
