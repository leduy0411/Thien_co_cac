import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CONTRAST_PAIR_RULES,
  CSS_VARIABLE_NAMES,
  EAST_THEME_PALETTE,
  THEME_TOKENS,
  type ThemePalette,
} from '@/lib/theme-tokens';

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Mã màu hex không hợp lệ: ${hex}`);
  }
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return [r, g, b];
}

function relativeLuminance(hex: string): number {
  const [r8, g8, b8] = hexToRgb(hex);
  const toLinear = (channel8: number): number => {
    const srgb = channel8 / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  const r = toLinear(r8);
  const g = toLinear(g8);
  const b = toLinear(b8);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Hệ màu cổ phong Phương Đông & chuẩn tương phản WCAG', () => {
  it('khóa mặc định toàn site theo đúng bảng màu Dạ Tiên Giới (mực đêm lam & linh quang ngọc bích)', () => {
    expect(EAST_THEME_PALETTE.bg).toBe('#0a0f1a');
    expect(EAST_THEME_PALETTE.bgDeep).toBe('#05080f');
    expect(EAST_THEME_PALETTE.surface).toBe('#121b2a');
    expect(EAST_THEME_PALETTE.surfaceRaised).toBe('#1a2638');
    expect(EAST_THEME_PALETTE.moon).toBe('#e8eef2');
    expect(EAST_THEME_PALETTE.textMuted).toBe('#9fb0bf');
    expect(EAST_THEME_PALETTE.jade).toBe('#6fd3c1');
    expect(EAST_THEME_PALETTE.jadeDeep).toBe('#2e7d73');
    expect(EAST_THEME_PALETTE.spiritGold).toBe('#e3c77a');
    expect(EAST_THEME_PALETTE.cinnabar).toBe('#c0392b');
    expect(EAST_THEME_PALETTE.cinnabarText).toBe('#f07167');
    expect('west' in THEME_TOKENS).toBe(false);
  });

  describe('Tương phản WCAG cho [data-theme="east"]', () => {
    const palette: ThemePalette = THEME_TOKENS.east;

    for (const rule of CONTRAST_PAIR_RULES) {
      it(`${rule.label} (${rule.foreground} trên ${rule.background}) >= ${rule.minRatio}:1`, () => {
        const fgHex = palette[rule.foreground];
        const bgHex = palette[rule.background];
        const ratio = contrastRatio(fgHex, bgHex);
        expect(
          ratio,
          `[east] ${fgHex} trên ${bgHex} chỉ đạt ${ratio.toFixed(2)}:1 (yêu cầu >= ${rule.minRatio}:1)`
        ).toBeGreaterThanOrEqual(rule.minRatio);
      });
    }
  });

  it('đồng bộ 1-1 mã hex với src/app/globals.css, gỡ bỏ [data-theme="west"] và không chứa backdrop-filter', () => {
    const globalsCssPath = path.resolve(process.cwd(), 'src/app/globals.css');
    const cssContent = fs.readFileSync(globalsCssPath, 'utf8');

    expect(cssContent).not.toMatch(/backdrop-filter\s*:/i);
    expect(cssContent).not.toMatch(/\[data-theme="west"\]/);

    const eastBlockMatch = cssContent.match(/\[data-theme="east"\]\s*\{([^}]+)\}/);
    expect(eastBlockMatch).not.toBeNull();

    const eastBlock = eastBlockMatch![1];

    for (const [tokenKey, cssVarName] of Object.entries(CSS_VARIABLE_NAMES) as Array<
      [keyof ThemePalette, string]
    >) {
      expect(eastBlock).toContain(`${cssVarName}: ${THEME_TOKENS.east[tokenKey]};`);
    }
  });

  it('cấm backdrop-filter / backdrop-blur, thẻ <canvas> và ký tự Unicode chiêm tinh trong mã giao diện', () => {
    const collectSourceFiles = (dir: string): string[] => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      const files: string[] = [];
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== 'tests') {
            files.push(...collectSourceFiles(fullPath));
          }
        } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
          files.push(fullPath);
        }
      }
      return files;
    };

    const srcDir = path.resolve(process.cwd(), 'src');
    const sourceFiles = collectSourceFiles(srcDir);
    const forbiddenZodiacOrPlanetUnicode = /[\u2609\u263D-\u2653]/u;

    for (const filePath of sourceFiles) {
      const content = fs.readFileSync(filePath, 'utf8');
      const rel = path.relative(process.cwd(), filePath);
      expect(content, `${rel} không được dùng backdrop-blur`).not.toMatch(/backdrop-blur-/);
      expect(content, `${rel} không được dùng thẻ <canvas>`).not.toMatch(/<canvas[\s>]/i);
      expect(content, `${rel} không được chứa ký tự Unicode cung/hành tinh`).not.toMatch(
        forbiddenZodiacOrPlanetUnicode
      );
    }
  });
});
