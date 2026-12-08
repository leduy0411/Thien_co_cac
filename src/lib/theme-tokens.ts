export type RealmTheme = 'east' | 'west';

export interface ThemePalette {
  /** Nền chính (Mực / Chàm đêm) */
  bg: string;
  /** Nền thẻ nâng nhẹ trên nền chính */
  bgElevated: string;
  /** Bề mặt chữ / giấy cổ (Giấy dó / Giấy da) */
  surfaceText: string;
  /** Chữ phụ trên nền tối */
  textMuted: string;
  /** Kim loại, viền (Vàng đồng / Đồng thau) */
  metal: string;
  /** Nhấn chính — chỉ làm nền nút, viền, icon, dấu ấn (Chu sa / Xanh rỉ đồng) */
  accentPrimary: string;
  /** Nhấn phụ — chỉ làm nền nút phụ, viền phụ, dấu sáp (Nâu ố / Đỏ sáp) */
  accentSecondary: string;
  /** Chữ nhấn sắc sáng trên nền tối */
  accentText: string;
  /** Chữ sáng đặt trên nền nhấn chính (WCAG >= 4.5:1) */
  onAccentPrimary: string;
  /** Chữ sáng đặt trên nền nhấn phụ (WCAG >= 4.5:1) */
  onAccentSecondary: string;
  /** Chữ mực sẫm khi đặt trên bề mặt cuộn giấy dó / bản đồ giấy da */
  inkOnSurface: string;
}

export const CSS_VARIABLE_NAMES: Record<keyof ThemePalette, string> = {
  bg: '--bg',
  bgElevated: '--bg-elevated',
  surfaceText: '--surface-text',
  textMuted: '--text-muted',
  metal: '--metal',
  accentPrimary: '--accent-primary',
  accentSecondary: '--accent-secondary',
  accentText: '--accent-text',
  onAccentPrimary: '--on-accent-primary',
  onAccentSecondary: '--on-accent-secondary',
  inkOnSurface: '--ink-on-surface',
};

export const THEME_TOKENS: Record<RealmTheme, ThemePalette> = {
  east: {
    bg: '#14110f',
    bgElevated: '#1e1916',
    surfaceText: '#e8dcc0',
    textMuted: '#bfb093',
    metal: '#b08d3c',
    accentPrimary: '#b3261e',
    accentSecondary: '#6b4f2a',
    accentText: '#f28b82',
    onAccentPrimary: '#fff8eb',
    onAccentSecondary: '#fff8eb',
    inkOnSurface: '#14110f',
  },
  west: {
    bg: '#0f1a2e',
    bgElevated: '#16243d',
    surfaceText: '#d9cfb4',
    textMuted: '#b5ab90',
    metal: '#b8923a',
    accentPrimary: '#3f7f74',
    accentSecondary: '#8e2a2a',
    accentText: '#7fd4c5',
    onAccentPrimary: '#ffffff',
    onAccentSecondary: '#fff8eb',
    inkOnSurface: '#0f1a2e',
  },
};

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

export const CONTRAST_PAIR_RULES: readonly ContrastPairRule[] = [
  {
    label: 'Văn bản chính trên nền gốc',
    foreground: 'surfaceText',
    background: 'bg',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Văn bản chính trên nền thẻ nâng',
    foreground: 'surfaceText',
    background: 'bgElevated',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Văn bản phụ trên nền gốc',
    foreground: 'textMuted',
    background: 'bg',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Văn bản phụ trên nền thẻ nâng',
    foreground: 'textMuted',
    background: 'bgElevated',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ nhấn sáng (--accent-text) trên nền gốc',
    foreground: 'accentText',
    background: 'bg',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ nhấn sáng (--accent-text) trên nền thẻ nâng',
    foreground: 'accentText',
    background: 'bgElevated',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ kim loại trên nền gốc',
    foreground: 'metal',
    background: 'bg',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ kim loại trên nền thẻ nâng',
    foreground: 'metal',
    background: 'bgElevated',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ sáng trên nền nút nhấn chính',
    foreground: 'onAccentPrimary',
    background: 'accentPrimary',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ sáng trên nền nút nhấn phụ',
    foreground: 'onAccentSecondary',
    background: 'accentSecondary',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Chữ mực sẫm trên bề mặt giấy cổ',
    foreground: 'inkOnSurface',
    background: 'surfaceText',
    minRatio: WCAG_THRESHOLDS.normalText,
  },
  {
    label: 'Tiêu đề lớn kim loại trên nền thẻ nâng (WCAG Large Text >= 3:1)',
    foreground: 'metal',
    background: 'bgElevated',
    minRatio: WCAG_THRESHOLDS.largeText,
  },
] as const;
