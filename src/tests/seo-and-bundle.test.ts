import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import {
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildWebApplicationJsonLd,
} from '@/lib/seo';

describe('Kiểm thử SEO, Sitemap, Robots & Tách Bundle JSON (Giai đoạn 7)', () => {
  it('sitemap.ts chỉ chứa trang công bố (published), không chứa URL có query và không chứa /og, /chia-se, hop-tuoi, hop-cung', () => {
    const entries = sitemap();
    // 14 trang tĩnh/công cụ + 12 con giáp + 64 quẻ + 14 sao + 12 cung = 116 URL
    expect(entries).toHaveLength(116);

    for (const item of entries) {
      expect(item.url).not.toContain('?');
      expect(item.url).not.toContain('/og');
      expect(item.url).not.toContain('/chia-se');
      expect(item.url).not.toContain('/hop-tuoi/');
      expect(item.url).not.toContain('/hop-cung/');
    }
  });

  it('robots.ts KHÔNG chặn /og và /chia-se, đồng thời trỏ về sitemap.xml', () => {
    const rb = robots();
    const rules = Array.isArray(rb.rules) ? rb.rules : [rb.rules];
    for (const rule of rules) {
      const disallowList = Array.isArray(rule.disallow)
        ? rule.disallow
        : rule.disallow
          ? [rule.disallow]
          : [];
      expect(disallowList).not.toContain('/og');
      expect(disallowList).not.toContain('/chia-se');
    }
    expect(String(rb.sitemap)).toMatch(/\/sitemap\.xml$/);
  });

  it('tạo đúng cấu trúc JSON-LD BreadcrumbList, FAQPage và WebApplication', () => {
    const bc = buildBreadcrumbJsonLd([
      { name: 'Trang chủ', path: '/' },
      { name: 'Phương Đông', path: '/phuong-dong' },
    ]);
    expect(bc['@type']).toBe('BreadcrumbList');
    expect(bc.itemListElement).toHaveLength(2);

    const faq = buildFaqPageJsonLd([
      { question: 'Câu hỏi mẫu?', answer: 'Câu trả lời mẫu.' },
    ]);
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity).toHaveLength(1);

    const app = buildWebApplicationJsonLd({
      name: 'Bát Tự',
      description: 'Mô tả',
      path: '/phuong-dong/bat-tu',
    });
    expect(app['@type']).toBe('WebApplication');
    expect(app.inLanguage).toBe('vi');
  });

  it('không có Client Component ("use client") nào import trực tiếp các tệp JSON lớn', () => {
    const collectFiles = (dir: string): string[] => {
      const out: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== 'tests') out.push(...collectFiles(full));
        } else if (/\.(ts|tsx)$/.test(entry.name)) {
          out.push(full);
        }
      }
      return out;
    };

    const files = collectFiles(path.resolve(process.cwd(), 'src'));
    const largeJsonNames = [
      'zodiac-12.json',
      'hexagrams-64.json',
      'compatibility-east.json',
      'stars-14.json',
      'signs-12.json',
      'compatibility-west.json',
      'places.json',
      'east-data',
      'west-data',
    ];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      if (!content.includes("'use client'") && !content.includes('"use client"')) {
        continue;
      }
      // Cho phép import type-only từ east-data / west-data; cấm import runtime JSON hoặc giá trị từ kho dữ liệu
      const importLines = content
        .split(/\r?\n/)
        .filter((line) => /^\s*import\s+/.test(line) && !/^\s*import\s+type\s+/.test(line));

      for (const line of importLines) {
        for (const forbidden of largeJsonNames) {
          expect(
            line,
            `Client Component ${path.relative(process.cwd(), filePath)} không được import runtime ${forbidden}`
          ).not.toContain(forbidden);
        }
      }
    }
  });
});
