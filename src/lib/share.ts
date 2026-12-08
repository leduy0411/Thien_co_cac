import {
  ALLOWED_SHARE_TOOLS,
  type ShareToolId,
  ogQuerySchema,
  parseBirthSearchParams,
  parseHexagramSearchParams,
} from '@/lib/params';
import type { RealmTheme } from '@/lib/theme-tokens';
import { computeBatTuChart } from '@/lib/engines/bat-tu-engine';
import { computeTuViChart } from '@/lib/engines/tu-vi-engine';
import { evaluateHexagramCode } from '@/lib/engines/bat-quai-engine';
import {
  ZODIAC_SIGN_NAMES_VI,
  computeAstroChart,
} from '@/lib/engines/astrology-engine';
import { getHexagramByNumber } from '@/lib/east-data';
import { getPlaceById } from '@/lib/west-data';
import { solarToLunar } from '@/lib/engines/lunar-calendar';
import { NGU_HANH_LABELS } from '@/components/east/EastScrollPrimitives';

export interface ToolShareMeta {
  tool: ShareToolId;
  realm: RealmTheme;
  toolPath: string;
  toolName: string;
  defaultHeadline: string;
  defaultSubtitle: string;
}

export const TOOL_SHARE_META: Record<ShareToolId, ToolShareMeta> = {
  'tu-vi': {
    tool: 'tu-vi',
    realm: 'east',
    toolPath: '/phuong-dong/tu-vi',
    toolName: 'Lá Số Tử Vi Đẩu Số',
    defaultHeadline: 'Thiên Cơ Các · Lá Số Tử Vi',
    defaultSubtitle: 'An 12 cung Thiên Bàn, 14 Chính Tinh, Đại Hạn & Tứ Hóa',
  },
  'bat-tu': {
    tool: 'bat-tu',
    realm: 'east',
    toolPath: '/phuong-dong/bat-tu',
    toolName: 'Lá Số Bát Tự Tứ Trụ',
    defaultHeadline: 'Thiên Cơ Các · Tứ Trụ Bát Tự',
    defaultSubtitle: 'Chuẩn điểm Lập Xuân & 12 Tiết Khí · Cân Bằng Ngũ Hành',
  },
  'gieo-que': {
    tool: 'gieo-que',
    realm: 'east',
    toolPath: '/phuong-dong/gieo-que',
    toolName: 'Gieo Quẻ Kinh Dịch 64 Quẻ',
    defaultHeadline: 'Thiên Cơ Các · Chu Dịch Bốc Quái',
    defaultSubtitle: 'Gieo ba đồng tiền cổ · Quẻ Chủ, Quẻ Hỗ & Quẻ Biến',
  },
  'lich-van-nien': {
    tool: 'lich-van-nien',
    realm: 'east',
    toolPath: '/phuong-dong/lich-van-nien',
    toolName: 'Lịch Vạn Niên Âm – Dương',
    defaultHeadline: 'Thiên Cơ Các · Lịch Vạn Niên',
    defaultSubtitle: 'Âm – Dương đối chiếu (UTC+7), Can Chi & Giờ Hoàng Đạo',
  },
  'ban-do-sao': {
    tool: 'ban-do-sao',
    realm: 'west',
    toolPath: '/phuong-tay/ban-do-sao',
    toolName: 'Bản Đồ Sao Cá Nhân (Natal Chart)',
    defaultHeadline: 'Thiên Cơ Các · Bản Đồ Tinh Cầu',
    defaultSubtitle: 'Mặt Trời, Mặt Trăng, Cung Mọc & 12 Nhà Chuẩn DST',
  },
  'hop-doi': {
    tool: 'hop-doi',
    realm: 'west',
    toolPath: '/phuong-tay/hop-doi',
    toolName: 'Đối Chiếu Hợp Đôi Synastry',
    defaultHeadline: 'Thiên Cơ Các · Hợp Đôi Chiêm Tinh',
    defaultSubtitle: 'Góc chiếu giao thoa giữa hai bản đồ sao cá nhân',
  },
};

export interface SharePreviewSummary {
  valid: boolean;
  realm: RealmTheme;
  toolName: string;
  /** Chỉ chứa kết quả suy diễn (Can Chi, Mệnh, Cục, Quẻ, Big 3), tuyệt đối KHÔNG in ngày sinh */
  headline: string;
  subtitle: string;
  badgeText: string;
}

export function isShareToolId(value: string): value is ShareToolId {
  return (ALLOWED_SHARE_TOOLS as readonly string[]).includes(value);
}

/**
 * Tạo nội dung xem trước từ tham số URL đã kiểm thực bằng Zod.
 * Bảo mật: tuyệt đối KHÔNG in chuỗi ngày sinh (YYYY-MM-DD hoặc ngày/tháng/năm) lên mặt ảnh OG.
 */
export function buildSharePreviewSummary(
  rawQuery: Record<string, string | string[] | undefined>
): SharePreviewSummary {
  const flat: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(rawQuery)) {
    flat[k] = Array.isArray(v) ? v[0]?.trim() : v?.trim();
  }

  const parsedOg = ogQuerySchema.safeParse(flat);
  if (!parsedOg.success) {
    return {
      valid: false,
      realm: 'east',
      toolName: 'Thiên Cơ Các',
      headline: 'Thiên Cơ Các · Huyền Học Đông – Tây',
      subtitle: 'Tra cứu Tử Vi, Bát Tự, Kinh Dịch & Bản Đồ Sao miễn phí',
      badgeText: 'ZERO-DB ARCHIVE',
    };
  }

  const tool = parsedOg.data.tool;
  const meta = TOOL_SHARE_META[tool];

  if (tool === 'gieo-que') {
    const hexParsed = parseHexagramSearchParams(flat);
    if (hexParsed.status === 'valid') {
      const evaluated = evaluateHexagramCode(hexParsed.q);
      const hexData = getHexagramByNumber(evaluated.primaryNumber);
      const changedText = evaluated.changed
        ? `Biến Quẻ ${evaluated.changed.number} (${evaluated.changed.fullName})`
        : 'Quẻ Tĩnh (Không hào động)';
      return {
        valid: true,
        realm: 'east',
        toolName: meta.toolName,
        headline: `Quẻ ${evaluated.primaryNumber} · ${evaluated.primary.fullName}`,
        subtitle: `${hexData?.theme ?? 'Chu Dịch Bốc Quái'} · ${changedText}`,
        badgeText: `KINH DỊCH · ?q=${evaluated.code}`,
      };
    }
    return {
      valid: true,
      realm: meta.realm,
      toolName: meta.toolName,
      headline: meta.defaultHeadline,
      subtitle: meta.defaultSubtitle,
      badgeText: 'KINH DỊCH',
    };
  }

  const birthParsed = parseBirthSearchParams(flat);
  if (birthParsed.status !== 'valid') {
    return {
      valid: true,
      realm: meta.realm,
      toolName: meta.toolName,
      headline: meta.defaultHeadline,
      subtitle: meta.defaultSubtitle,
      badgeText: meta.realm === 'east' ? 'ĐÔNG PHƯƠNG' : 'ASTROLOGIA',
    };
  }

  const place = getPlaceById(birthParsed.params.p);
  const inputWithPlace = {
    ...birthParsed.birthInput,
    place: place ?? null,
  };

  if (tool === 'tu-vi') {
    const chart = computeTuViChart(inputWithPlace);
    const menhPalace = chart.palaces[chart.menhChiIndex];
    const topStar = menhPalace.majorStars[0]?.name ?? 'Vô Chính Diệu';
    return {
      valid: true,
      realm: 'east',
      toolName: meta.toolName,
      headline: `${chart.lunarDay.yearPillar.name} · ${chart.menhElementName}`,
      subtitle: `${chart.cucName} · Cung Mệnh tại ${menhPalace.chiName} (${topStar})`,
      badgeText: chart.gender === 'nam' ? 'NAM MỆNH' : 'NỮ MỆNH',
    };
  }

  if (tool === 'bat-tu') {
    const chart = computeBatTuChart(inputWithPlace);
    return {
      valid: true,
      realm: 'east',
      toolName: meta.toolName,
      headline: `Nhật Chủ ${chart.dayPillar.name} · ${NGU_HANH_LABELS[chart.dayPillar.canElement]}`,
      subtitle: `Năm ${chart.yearPillar.name} · Tháng ${chart.monthPillar.name}`,
      badgeText: `TIẾT ${chart.activeSolarTerm.name.toUpperCase()}`,
    };
  }

  if (tool === 'lich-van-nien') {
    const lunar = solarToLunar(birthParsed.resolvedSolarDate);
    return {
      valid: true,
      realm: 'east',
      toolName: meta.toolName,
      headline: `Ngày ${lunar.dayPillar.name} · Tháng ${lunar.monthPillar.name}`,
      subtitle: `Năm ${lunar.yearPillar.name} · ${NGU_HANH_LABELS[lunar.dayPillar.canElement]}`,
      badgeText: 'LỊCH VẠN NIÊN',
    };
  }

  if (tool === 'ban-do-sao') {
    const chart = computeAstroChart(inputWithPlace);
    const sun = chart.planets[0];
    const moon = chart.planets[1];
    const sunLabel = sun.possibleSigns
      ? `${ZODIAC_SIGN_NAMES_VI[sun.possibleSigns[0]]}/${ZODIAC_SIGN_NAMES_VI[sun.possibleSigns[1]]}`
      : ZODIAC_SIGN_NAMES_VI[sun.sign];
    const moonLabel = moon.possibleSigns
      ? `${ZODIAC_SIGN_NAMES_VI[moon.possibleSigns[0]]}/${ZODIAC_SIGN_NAMES_VI[moon.possibleSigns[1]]}`
      : ZODIAC_SIGN_NAMES_VI[moon.sign];
    const risingText = chart.ascendant
      ? ` · Cung Mọc ${ZODIAC_SIGN_NAMES_VI[chart.ascendant.sign]}`
      : '';
    return {
      valid: true,
      realm: 'west',
      toolName: meta.toolName,
      headline: `Mặt Trời ${sunLabel} · Mặt Trăng ${moonLabel}`,
      subtitle: `Bản Đồ Tinh Cầu${risingText}`,
      badgeText: 'NATAL CHART',
    };
  }

  return {
    valid: true,
    realm: meta.realm,
    toolName: meta.toolName,
    headline: meta.defaultHeadline,
    subtitle: meta.defaultSubtitle,
    badgeText: 'SYNASTRY',
  };
}
