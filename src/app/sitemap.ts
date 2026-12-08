import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';
import {
  getPublishedEastPairParams,
  getPublishedHexagramParams,
  getPublishedStarParams,
  getPublishedZodiacParams,
} from '@/lib/east-data';
import {
  getPublishedSignParams,
  getPublishedWestPairParams,
} from '@/lib/west-data';

const STATIC_AND_TOOL_ROUTES: ReadonlyArray<{
  path: string;
  priority: number;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
}> = [
  { path: '/', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/phuong-dong', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/phuong-dong/tu-vi', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/phuong-dong/bat-tu', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/phuong-dong/gieo-que', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/phuong-dong/lich-van-nien', priority: 0.9, changeFrequency: 'daily' },
  { path: '/phuong-tay', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/phuong-tay/ban-do-sao', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/phuong-tay/hop-doi', priority: 0.85, changeFrequency: 'weekly' },
  { path: '/phuong-tay/lich-thien-van', priority: 0.85, changeFrequency: 'daily' },
  { path: '/gioi-thieu', priority: 0.4, changeFrequency: 'monthly' },
  { path: '/chinh-sach-rieng-tu', priority: 0.3, changeFrequency: 'monthly' },
  { path: '/dieu-khoan', priority: 0.3, changeFrequency: 'monthly' },
  { path: '/lien-he', priority: 0.3, changeFrequency: 'monthly' },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl().replace(/\/+$/, '');
  const now = new Date();

  const entries: MetadataRoute.Sitemap = STATIC_AND_TOOL_ROUTES.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  for (const { slug } of getPublishedZodiacParams()) {
    entries.push({
      url: `${baseUrl}/phuong-dong/con-giap/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    });
  }

  for (const { slug } of getPublishedHexagramParams()) {
    entries.push({
      url: `${baseUrl}/phuong-dong/que/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    });
  }

  for (const { slug } of getPublishedStarParams()) {
    entries.push({
      url: `${baseUrl}/phuong-dong/sao/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    });
  }

  for (const { pair } of getPublishedEastPairParams()) {
    entries.push({
      url: `${baseUrl}/phuong-dong/hop-tuoi/${pair}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.65,
    });
  }

  for (const { slug } of getPublishedSignParams()) {
    entries.push({
      url: `${baseUrl}/phuong-tay/cung/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    });
  }

  for (const { pair } of getPublishedWestPairParams()) {
    entries.push({
      url: `${baseUrl}/phuong-tay/hop-cung/${pair}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.65,
    });
  }

  return entries;
}
