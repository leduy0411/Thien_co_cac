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

  it('RealmHeader & MobileDrawer KHÔNG còn nút loa, KHÔNG còn công tắc hiệu ứng chuyển động và KHÔNG chứa link /dev/am-thanh', () => {
    const header = readProjectFile('src/components/shell/RealmHeader.tsx');
    const drawer = readProjectFile('src/components/shell/MobileDrawer.tsx');
    const footer = readProjectFile('src/components/shell/SiteFooter.tsx');
    const sitemap = readProjectFile('src/app/sitemap.ts');

    expect(header).not.toContain('Volume2');
    expect(header).not.toContain('VolumeX');
    expect(header).not.toContain('Hiệu ứng chuyển động');
    expect(drawer).not.toContain('Volume2');
    expect(drawer).not.toContain('VolumeX');
    expect(drawer).not.toContain('Hiệu ứng chuyển động');
    expect(header).not.toContain('/dev/am-thanh');
    expect(drawer).not.toContain('/dev/am-thanh');
    expect(footer).not.toContain('/dev/am-thanh');
    expect(sitemap).not.toContain('/dev/am-thanh');
  });

  it('SiteFooter hiển thị đúng câu tham khảo, Chân Trời Núi Sương (không còn Bắc Đẩu, không còn công tắc chuyển động) và điều khiển âm thanh kín đáo Bật · Tắt', () => {
    const footer = readProjectFile('src/components/shell/SiteFooter.tsx');
    const horizon = readProjectFile('src/components/shell/FooterHorizon.tsx');
    expect(footer).toContain('Nội dung mang tính tham khảo văn hóa, giải trí.');
    expect(footer).toContain('<FooterHorizon />');
    expect(footer).not.toContain('BigDipperConstellation');
    expect(footer).not.toContain('Hiệu ứng chuyển động');
    expect(footer).toContain('Âm thanh:');
    expect(footer).toContain('Bật');
    expect(footer).toContain('Tắt');
    expect(horizon).toContain('/images/hero-2-nui-xa.webp');
    expect(horizon).toContain('/images/hero-5-may.webp');
    expect(horizon).toContain('天行健，君子以自強不息');
  });

  it('Nhạc nền dùng .m4a nối GainNode qua MediaElementAudioSourceNode, lặp crossfade 4s, ducking 30%, màn chào Bước vào dùng sessionStorage', () => {
    const ambient = readProjectFile('src/lib/audio/ambient-engine.ts');
    const sfx = readProjectFile('src/lib/audio/ancient-sfx.ts');
    const provider = readProjectFile('src/components/audio/AudioProvider.tsx');
    const gate = readProjectFile('src/components/shell/EntryGateOverlay.tsx');
    const layout = readProjectFile('src/app/layout.tsx');

    expect(ambient.startsWith("'use client';")).toBe(true);
    expect(sfx.startsWith("'use client';")).toBe(true);
    expect(provider.startsWith("'use client';")).toBe(true);
    expect(gate.startsWith("'use client';")).toBe(true);

    // File nhạc thật .m4a có tồn tại trong public/audio/
    expect(
      fs.existsSync(path.resolve(process.cwd(), 'public/audio/nhac-nen.m4a'))
    ).toBe(true);

    // Web Audio GainNode + MediaElementAudioSourceNode, preload="none", crossfade 2 kênh, ducking 30%
    expect(ambient).toContain('/audio/nhac-nen.m4a');
    expect(ambient).toContain("AUDIO_MIME_TYPE = 'audio/mp4'");
    expect(ambient).toContain('createMediaElementSource');
    expect(ambient).toContain('createGain');
    expect(ambient).toContain('duckForSfx');
    expect(ambient).toContain('audio.loop = false');
    expect(ambient).not.toMatch(/audio\.loop\s*=\s*true/);
    expect(ambient).toContain("audio.preload = 'none'");
    expect(ambient).toContain('startCrossfadeToNext');
    expect(ambient).toContain('scheduleRetryOnNextGesture');
    expect(ambient).toContain('failSilently');

    // Màn chào "Bước vào" gắn ở root layout, dùng sessionStorage try/catch, hỗ trợ Enter
    expect(layout).toContain('<EntryGateOverlay />');
    expect(gate).toContain('Bước vào');
    expect(gate).toContain('sessionStorage');
    expect(gate).toContain('/images/logo-ngang.webp');
    expect(gate).toContain("event.key === 'Enter'");

    // SFX giữ nguyên giới hạn 300ms & giải phóng node
    expect(sfx).toContain('MIN_SFX_INTERVAL_MS = 300');
    expect(sfx).toContain('onended');
    expect(sfx).toContain('disconnect');
    expect(provider).toContain('subscribeStatus');
  });

  it('Trang thử âm /dev/am-thanh và thư viện /dev/thanh-phan chỉ bật ở môi trường development và trả notFound ở production', () => {
    const devAudioPage = readProjectFile('src/app/dev/am-thanh/page.tsx');
    const devUiPage = readProjectFile('src/app/dev/thanh-phan/page.tsx');
    const header = readProjectFile('src/components/shell/RealmHeader.tsx');
    const footer = readProjectFile('src/components/shell/SiteFooter.tsx');
    const sitemap = readProjectFile('src/app/sitemap.ts');

    expect(devAudioPage).toContain("process.env.NODE_ENV !== 'development'");
    expect(devAudioPage).toContain('notFound()');
    expect(devUiPage).toContain("process.env.NODE_ENV !== 'development'");
    expect(devUiPage).toContain('notFound()');
    expect(header).not.toContain('/dev/thanh-phan');
    expect(footer).not.toContain('/dev/thanh-phan');
    expect(sitemap).not.toContain('/dev/thanh-phan');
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

  it('layout.tsx nạp Cormorant Garamond & Be Vietnam Pro (latin/vietnamese), nạp Noto Serif TC cục bộ (< 400KB), gắn AudioProvider và InkPageTransition', () => {
    const layout = readProjectFile('src/app/layout.tsx');
    const fontPath = path.resolve(
      process.cwd(),
      'src/assets/fonts/NotoSerifTC-Subset.woff2'
    );
    expect(layout).toContain('Cormorant_Garamond');
    expect(layout).toContain('Be_Vietnam_Pro');
    expect(layout).toContain('next/font/local');
    expect(layout).toContain('NotoSerifTC-Subset.woff2');
    expect(fs.existsSync(fontPath)).toBe(true);
    expect(fs.statSync(fontPath).size).toBeLessThan(400 * 1024);
    expect(layout).toContain('<AudioProvider>');
    expect(layout).toContain('<InkPageTransition />');
    expect(layout).not.toContain('Cinzel');
  });
});
