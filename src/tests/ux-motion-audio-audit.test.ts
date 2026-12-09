import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

function readProjectFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

describe('Kiểm tra tổng thể Dạ Tiên Giới: thị giác, chuyển động, truy cập & âm thanh Tiên Hiệp', () => {
  it('globals.css đặt @keyframes ở cấp gốc, khóa :focus-visible màu --jade, phủ giấy tuyên & viền nét mực và tôn trọng reduced-motion / offscreen / tab ẩn', () => {
    const css = readProjectFile('src/app/globals.css');

    // Kiểm tra toàn bộ @keyframes đều ở cấp gốc (độ sâu ngoặc nhọn bằng 0)
    let depth = 0;
    const lines = css.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (/^\s*@keyframes\s+/.test(line)) {
        expect(depth, `@keyframes tại dòng ${i + 1} phải nằm ở cấp gốc`).toBe(0);
      }
      for (const ch of line) {
        if (ch === '{') depth += 1;
        else if (ch === '}') depth -= 1;
      }
    }

    // Focus rõ ràng màu linh quang ngọc bích (--jade)
    expect(css).toMatch(/:focus-visible\s*\{[^}]*var\(--jade\)/);

    // Chất liệu giấy tối, giấy sáng, mép giấy rách, mây tường vân & mask nét bút mực
    expect(css).toContain('/images/giay-toi.webp');
    expect(css).toContain('/images/giay-sang.webp');
    expect(css).toContain('/images/mep-giay.webp');
    expect(css).toContain('/images/tuong-van.webp');
    expect(css).toContain('/images/net-muc.webp');
    expect(css).toContain('mask-image');

    // Tạm dừng khi offscreen hoặc tab ẩn và tôn trọng prefers-reduced-motion
    expect(css).toContain('[data-offscreen="true"]');
    expect(css).toContain('[data-page-hidden="true"]');
    expect(css).toContain('animation-play-state: paused');
    expect(css).toContain('prefers-reduced-motion: reduce');
  });

  it('SealStamp không dùng truncate/text-ellipsis và có kích thước tự co giãn min 84x84px', () => {
    const sealCode = readProjectFile('src/components/east/SealStamp.tsx').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    expect(sealCode).toContain('min-w-[84px]');
    expect(sealCode).toContain('min-h-[84px]');
    expect(sealCode).not.toMatch(/\btruncate\b/);
    expect(sealCode).not.toContain('text-ellipsis');
  });

  it('RealmHeader có nút loa đúng nhãn truy cập (aria-label) khi bật/tắt và KHÔNG chứa link /dev/am-thanh', () => {
    const header = readProjectFile('src/components/shell/RealmHeader.tsx');
    const drawer = readProjectFile('src/components/shell/MobileDrawer.tsx');
    const footer = readProjectFile('src/components/shell/SiteFooter.tsx');
    const sitemap = readProjectFile('src/app/sitemap.ts');

    expect(header).toContain('Tắt âm thanh nền');
    expect(header).toContain('Bật âm thanh nền thư giãn');
    expect(header).toContain('aria-pressed={soundEnabled}');
    expect(header).not.toContain('/dev/am-thanh');
    expect(drawer).not.toContain('/dev/am-thanh');
    expect(footer).not.toContain('/dev/am-thanh');
    expect(sitemap).not.toContain('/dev/am-thanh');
  });

  it('SiteFooter hiển thị đúng câu tham khảo, Chân Trời Núi Sương (không còn Bắc Đẩu) và công tắc Hiệu ứng chuyển động', () => {
    const footer = readProjectFile('src/components/shell/SiteFooter.tsx');
    const horizon = readProjectFile('src/components/shell/FooterHorizon.tsx');
    expect(footer).toContain('Nội dung mang tính tham khảo văn hóa, giải trí.');
    expect(footer).toContain('<FooterHorizon />');
    expect(footer).not.toContain('BigDipperConstellation');
    expect(footer).toContain('Hiệu ứng chuyển động');
    expect(horizon).toContain('/images/hero-2-nui-xa.webp');
    expect(horizon).toContain('/images/hero-5-may.webp');
    expect(horizon).toContain('天行健，君子以自強不息');
  });

  it('Nhạc nền dùng file .m4a (type="audio/mp4") lặp crossfade 2 kênh không dùng loop mặc định, tắt êm khi lỗi & SFX giới hạn 300ms', () => {
    const ambient = readProjectFile('src/lib/audio/ambient-engine.ts');
    const sfx = readProjectFile('src/lib/audio/ancient-sfx.ts');
    const provider = readProjectFile('src/components/audio/AudioProvider.tsx');

    expect(ambient.startsWith("'use client';")).toBe(true);
    expect(sfx.startsWith("'use client';")).toBe(true);
    expect(provider.startsWith("'use client';")).toBe(true);

    // File nhạc thật .m4a có tồn tại trong public/audio/
    expect(
      fs.existsSync(path.resolve(process.cwd(), 'public/audio/nhac-nen.m4a'))
    ).toBe(true);

    // Khai báo nguồn audio/mp4, preload="none", KHÔNG dùng loop mặc định, lặp bằng crossfade 2 kênh
    expect(ambient).toContain('/audio/nhac-nen.m4a');
    expect(ambient).toContain("AUDIO_MIME_TYPE = 'audio/mp4'");
    expect(ambient).toContain('audio.loop = false');
    expect(ambient).not.toMatch(/audio\.loop\s*=\s*true/);
    expect(ambient).toContain("audio.preload = 'none'");
    expect(ambient).toContain('startCrossfadeToNext');
    expect(ambient).toContain('failSilently');

    // SFX giữ nguyên giới hạn 300ms, giải phóng node & mặc định tắt ở AudioProvider
    expect(sfx).toContain('MIN_SFX_INTERVAL_MS = 300');
    expect(sfx).toContain('onended');
    expect(sfx).toContain('disconnect');
    expect(provider).toContain('useState(false)');
    expect(provider).toContain('subscribeStatus');
  });

  it('Trang thử âm /dev/am-thanh chỉ bật ở môi trường development và trả notFound ở production', () => {
    const devPage = readProjectFile('src/app/dev/am-thanh/page.tsx');
    expect(devPage).toContain("process.env.NODE_ENV !== 'development'");
    expect(devPage).toContain('notFound()');
  });

  it('HoangPhuTalisman, HorizontalScrollBanner, JadePlaqueCard & LightPaperReadingBox dùng đúng họa tiết mới', () => {
    const talisman = readProjectFile('src/components/east/HoangPhuTalisman.tsx');
    const scrollBanner = readProjectFile('src/components/east/HorizontalScrollBanner.tsx');
    const jadePlaque = readProjectFile('src/components/east/JadePlaqueCard.tsx');
    const lightPaper = readProjectFile('src/components/east/LightPaperReadingBox.tsx');

    expect(talisman).toContain('/images/hoang-phu.webp');
    expect(talisman).toContain('BrushLineBar');
    expect(scrollBanner).toContain('/images/cuon-truc.webp');
    expect(jadePlaque).toContain('/images/ngoc-bai-ngang.webp');
    expect(lightPaper).toContain('light-paper-surface');
    expect(lightPaper).toContain('torn-paper-edge');
  });

  it('layout.tsx nạp đủ 3 font Google với subsets latin & vietnamese, gắn AudioProvider và InkPageTransition', () => {
    const layout = readProjectFile('src/app/layout.tsx');
    expect(layout).toContain('Cormorant_Garamond');
    expect(layout).toContain('Be_Vietnam_Pro');
    expect(layout).toContain('Noto_Serif_TC');
    expect(layout).toContain('<AudioProvider>');
    expect(layout).toContain('<InkPageTransition />');
    expect(layout).not.toContain('Cinzel');
  });
});
