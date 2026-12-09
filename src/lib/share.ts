import {
  ALLOWED_SHARE_TOOLS,
  type ShareToolId,
  ogQuerySchema,
  parseBirthSearchParams,
  parseHexagramSearchParams,
} from '@/lib/params';
import { computeBatTuChart } from '@/lib/engines/bat-tu-engine';
import { computeTuViChart } from '@/lib/engines/tu-vi-engine';
import { evaluateHexagramCode } from '@/lib/engines/bat-quai-engine';
import { getHexagramByNumber } from '@/lib/east-data';
import { solarToLunar } from '@/lib/engines/lunar-calendar';
import { NGU_HANH_LABELS } from '@/components/east/EastScrollPrimitives';

export interface ToolShareMeta {
  tool: ShareToolId;
  toolPath: string;
  toolName: string;
  defaultHeadline: string;
  defaultSubtitle: string;
}

export const TOOL_SHARE_META: Record<ShareToolId, ToolShareMeta> = {
  'tu-vi': {
    tool: 'tu-vi',
    toolPath: '/phuong-dong/tu-vi',
    toolName: 'Lá Số Tử Vi Đẩu Số',
    defaultHeadline: 'Thiên Cơ Các · Lá Số Tử Vi',
    defaultSubtitle: 'An 12 cung Thiên Bàn, 14 Chính Tinh, Đại Hạn & Tứ Hóa',
  },
  'bat-tu': {
    tool: 'bat-tu',
    toolPath: '/phuong-dong/bat-tu',
    toolName: 'Lá Số Bát Tự Tứ Trụ',
    defaultHeadline: 'Thiên Cơ Các · Tứ Trụ Bát Tự',
    defaultSubtitle: 'Chuẩn điểm Lập Xuân & 12 Tiết Khí · Cân Bằng Ngũ Hành',
  },
  'gieo-que': {
    tool: 'gieo-que',
    toolPath: '/phuong-dong/gieo-que',
    toolName: 'Gieo Quẻ Kinh Dịch 64 Quẻ',
    defaultHeadline: 'Thiên Cơ Các · Chu Dịch Bốc Quái',
    defaultSubtitle: 'Gieo ba đồng tiền cổ · Quẻ Chủ, Quẻ Hỗ & Quẻ Biến',
  },
  'lich-van-nien': {
    tool: 'lich-van-nien',
    toolPath: '/phuong-dong/lich-van-nien',
    toolName: 'Lịch Vạn Niên Âm – Dương',
    defaultHeadline: 'Thiên Cơ Các · Lịch Vạn Niên',
    defaultSubtitle: 'Âm – Dương đối chiếu chuẩn giờ Việt Nam, Can Chi & Giờ Hoàng Đạo',
  },
};

export interface SharePreviewSummary {
  valid: boolean;
  toolName: string;
  /** Chỉ chứa kết quả suy diễn (Can Chi, Mệnh, Cục, Quẻ), tuyệt đối KHÔNG in ngày sinh */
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
      toolName: 'Thiên Cơ Các',
      headline: 'Thiên Cơ Các · Huyền Học Phương Đông',
      subtitle: 'Tra cứu Tử Vi, Bát Tự, Kinh Dịch & Lịch Vạn Niên miễn phí',
      badgeText: 'THƯ KHỐ CỔ PHONG',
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
        toolName: meta.toolName,
        headline: `Quẻ ${evaluated.primaryNumber} · ${evaluated.primary.fullName}`,
        subtitle: `${hexData?.theme ?? 'Chu Dịch Bốc Quái'} · ${changedText}`,
        badgeText: `KINH DỊCH · QUẺ SỐ ${evaluated.primaryNumber}`,
      };
    }
    return {
      valid: true,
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
      toolName: meta.toolName,
      headline: meta.defaultHeadline,
      subtitle: meta.defaultSubtitle,
      badgeText: 'ĐÔNG PHƯƠNG',
    };
  }

  if (tool === 'tu-vi') {
    const chart = computeTuViChart(birthParsed.birthInput);
    const menhPalace = chart.palaces[chart.menhChiIndex];
    const topStar = menhPalace.majorStars[0]?.name ?? 'Vô Chính Diệu';
    return {
      valid: true,
      toolName: meta.toolName,
      headline: `${chart.lunarDay.yearPillar.name} · ${chart.menhElementName}`,
      subtitle: `${chart.cucName} · Cung Mệnh tại ${menhPalace.chiName} (${topStar})`,
      badgeText: chart.gender === 'nam' ? 'NAM MỆNH' : 'NỮ MỆNH',
    };
  }

  if (tool === 'bat-tu') {
    const chart = computeBatTuChart(birthParsed.birthInput);
    return {
      valid: true,
      toolName: meta.toolName,
      headline: `Nhật Chủ ${chart.dayPillar.name} · ${NGU_HANH_LABELS[chart.dayPillar.canElement]}`,
      subtitle: `Năm ${chart.yearPillar.name} · Tháng ${chart.monthPillar.name}`,
      badgeText: `TIẾT ${chart.activeSolarTerm.name.toUpperCase()}`,
    };
  }

  const lunar = solarToLunar(birthParsed.resolvedSolarDate);
  return {
    valid: true,
    toolName: meta.toolName,
    headline: `Ngày ${lunar.dayPillar.name} · Tháng ${lunar.monthPillar.name}`,
    subtitle: `Năm ${lunar.yearPillar.name} · ${NGU_HANH_LABELS[lunar.dayPillar.canElement]}`,
    badgeText: 'LỊCH VẠN NIÊN',
  };
}
