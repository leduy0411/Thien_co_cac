export interface ThemePalette {
  /** Nền chính — mực đêm lam (#0a0f1a) */
  bg: string;
  /** Nền sâu nhất — đêm sâu tiên sơn (#05080f) */
  bgDeep: string;
  /** Nền thẻ (#121b2a) — tên cũ `bgElevated` trỏ cùng giá trị */
  bgElevated: string;
  /** Nền thẻ (#121b2a) */
  surface: string;
  /** Nền nổi bật khi hover (#1a2638) */
  surfaceRaised: string;
  /** Chữ chính ánh trăng (#e8eef2) — tên cũ `surfaceText` / `text` */
  surfaceText: string;
  /** Chữ chính ánh trăng (#e8eef2) */
  moon: string;
  /** Chữ chính (#e8eef2) */
  text: string;
  /** Chữ phụ sương lạnh (#9fb0bf) */
  textMuted: string;
  /** Linh quang ngọc bích — màu nhấn CHÍNH (#6fd3c1) */
  jade: string;
  /** Ngọc thẫm — viền & nền nút phụ (#2e7d73) */
  jadeDeep: string;
  /** Kim quang / phù chú — dùng rất tiết chế (#e3c77a) */
  spiritGold: string;
  /** Bí danh tương thích cho lớp cũ (ánh ngọc bích #6fd3c1 thay vàng cung đình) */
  metal: string;
  /** Đỏ chu sa — CHỈ dùng cho ấn triện, hào động, nền nút chính; không dùng cho chữ (#c0392b) */
  cinnabar: string;
  /** Bí danh tương thích của --cinnabar (#c0392b) */
  accentPrimary: string;
  /** Nền nút phụ ngọc thẫm (#2e7d73) */
  accentSecondary: string;
  /** Chữ đỏ trên nền tối (#f07167) */
  cinnabarText: string;
  /** Bí danh tương thích của --cinnabar-text (#f07167) */
  accentText: string;
  /** Chữ sáng đặt trên nền đỏ chu sa (#fff8eb, WCAG >= 5.15:1) */
  onAccentPrimary: string;
  /** Chữ sáng đặt trên nền ngọc thẫm (#f4faf9, WCAG >= 4.63:1) */
  onAccentSecondary: string;
  /** Chữ mực lam sẫm đặt trên nền sáng ánh trăng / ngọc (#0a0f1a) */
  inkOnSurface: string;
}

export const CSS_VARIABLE_NAMES: Record<keyof ThemePalette, string> = {
  bg: '--bg',
  bgDeep: '--bg-deep',
  bgElevated: '--bg-elevated',
  surface: '--surface',
  surfaceRaised: '--surface-raised',
  surfaceText: '--surface-text',
  moon: '--moon',
  text: '--text',
  textMuted: '--text-muted',
  jade: '--jade',
  jadeDeep: '--jade-deep',
  spiritGold: '--spirit-gold',
  metal: '--metal',
  cinnabar: '--cinnabar',
  accentPrimary: '--accent-primary',
  accentSecondary: '--accent-secondary',
  cinnabarText: '--cinnabar-text',
  accentText: '--accent-text',
  onAccentPrimary: '--on-accent-primary',
  onAccentSecondary: '--on-accent-secondary',
  inkOnSurface: '--ink-on-surface',
};

export const EAST_THEME_PALETTE: ThemePalette = {
  bg: '#0a0f1a',
  bgDeep: '#05080f',
  bgElevated: '#121b2a',
  surface: '#121b2a',
  surfaceRaised: '#1a2638',
  surfaceText: '#e8eef2',
  moon: '#e8eef2',
  text: '#e8eef2',
  textMuted: '#9fb0bf',
  jade: '#6fd3c1',
  jadeDeep: '#2e7d73',
  spiritGold: '#e3c77a',
  metal: '#6fd3c1',
  cinnabar: '#c0392b',
  accentPrimary: '#c0392b',
  accentSecondary: '#2e7d73',
  cinnabarText: '#f07167',
  accentText: '#f07167',
  onAccentPrimary: '#fff8eb',
  onAccentSecondary: '#f4faf9',
  inkOnSurface: '#0a0f1a',
};

export const THEME_TOKENS = {
  east: EAST_THEME_PALETTE,
} as const;

export const WCAG_THRESHOLDS = {
  normalText: 4.5,
  largeText: 3.0,
} as const;

export interface ContrastPairRule {
  label: string;
  foreground: keyof ThemePalette;
  background: keyof ThemePalette;
  minRatio: number;
}

const TEXT_COLORS: ReadonlyArray<[keyof ThemePalette, string]> = [
  ['moon', 'Chữ chính ánh trăng (--moon)'],
  ['textMuted', 'Chữ phụ sương lạnh (--text-muted)'],
  ['jade', 'Linh quang ngọc bích (--jade)'],
  ['spiritGold', 'Kim quang bùa chú (--spirit-gold)'],
  ['cinnabarText', 'Chữ đỏ chu sa (--cinnabar-text)'],
];

const SURFACE_COLORS: ReadonlyArray<[keyof ThemePalette, string]> = [
  ['bgDeep', 'nền đêm sâu (--bg-deep)'],
  ['bg', 'nền mực đêm lam (--bg)'],
  ['surface', 'nền thẻ (--surface)'],
  ['surfaceRaised', 'nền nổi bật (--surface-raised)'],
];

export const CONTRAST_PAIR_RULES: readonly ContrastPairRule[] = [
  ...TEXT_COLORS.flatMap(([fg, fgLabel]) =>
    SURFACE_COLORS.map(([bg, bgLabel]) => ({
      label: `${fgLabel} trên ${bgLabel}`,
      foreground: fg,
      background: bg,
      minRatio: WCAG_THRESHOLDS.normalText,
    }))
  ),
  {
    label: 'Chữ sáng trên nền ấn/nút đỏ chu sa (--cinnabar)',
    foreground: 'onAccentPrimary',
    background: 'cinnabar',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ sáng trên nền ngọc thẫm (--jade-deep)',
    foreground: 'onAccentSecondary',
    background: 'jadeDeep',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ mực lam trên nền sáng ánh trăng (--moon)',
    foreground: 'inkOnSurface',
    background: 'moon',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ mực lam trên nút linh quang ngọc bích (--jade)',
    foreground: 'inkOnSurface',
    background: 'jade',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
];
