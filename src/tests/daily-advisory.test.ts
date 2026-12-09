import { describe, expect, it } from 'vitest';
import {
  THAP_NHI_TRUC,
  computeAuspiciousHoursForDay,
  computeDailyAdvisory,
  computeTrucForLunarDay,
  evaluateChiRelation,
} from '@/lib/engines/daily-advisory';
import { computeTuViChart } from '@/lib/engines/tu-vi-engine';
import {
  inspectSelectedTuViPalace,
  interpretTuViChart,
} from '@/lib/engines/tu-vi-interpretation';
import { computeBatTuChart } from '@/lib/engines/bat-tu-engine';
import {
  interpretBatTuChart,
  resolveThapThan,
} from '@/lib/engines/bat-tu-interpretation';

describe('Engine Nên Làm & Kiêng Kỵ Theo Ngày (daily-advisory.ts)', () => {
  it('tính đúng đủ 12 Trực theo tháng Âm lịch (tháng Giêng khởi Kiến tại Dần)', () => {
    expect(THAP_NHI_TRUC).toHaveLength(12);
    // Tháng 1 Âm lịch (tháng Dần, chi = 2) -> ngày Dần (2) là Trực Kiến
    expect(computeTrucForLunarDay(1, 2).id).toBe('kien');
    expect(computeTrucForLunarDay(1, 3).id).toBe('tru');
    expect(computeTrucForLunarDay(1, 8).id).toBe('pha');
    expect(computeTrucForLunarDay(1, 10).id).toBe('thanh');
    expect(computeTrucForLunarDay(1, 0).id).toBe('khai');
    expect(computeTrucForLunarDay(1, 1).id).toBe('be');

    // Tháng 2 Âm lịch (tháng Mão, chi = 3) -> ngày Mão (3) là Trực Kiến
    expect(computeTrucForLunarDay(2, 3).id).toBe('kien');
  });

  it('nhận diện chuẩn các quan hệ Địa Chi: Lục Hợp, Tam Hợp, Lục Xung, Tương Hại, Tương Hình, Bình Hòa', () => {
    expect(evaluateChiRelation(0, 1, 'tuổi').type).toBe('luc-hop');     // Tý – Sửu
    expect(evaluateChiRelation(0, 4, 'tuổi').type).toBe('tam-hop');     // Tý – Thìn
    expect(evaluateChiRelation(0, 6, 'tuổi').type).toBe('luc-xung');    // Tý – Ngọ
    expect(evaluateChiRelation(0, 7, 'tuổi').type).toBe('tuong-hai');   // Tý – Mùi
    expect(evaluateChiRelation(0, 3, 'tuổi').type).toBe('tuong-hinh');  // Tý – Mão
    expect(evaluateChiRelation(4, 4, 'tuổi').type).toBe('tuong-hinh');  // Thìn tự hình
    expect(evaluateChiRelation(0, 2, 'tuổi').type).toBe('binh-hoa');    // Tý – Dần
  });

  it('tính đúng 6 khung Giờ Hoàng Đạo và loại trừ giờ xung tuổi khỏi top pick', () => {
    // Ngày Dần (2): Thanh Long khởi Tý (0) -> Hoàng Đạo tại Tý(0), Sửu(1), Thìn(4), Tỵ(5), Mùi(7), Tuất(10)
    const hours = computeAuspiciousHoursForDay(2, 6); // Tuổi Ngọ (6) xung giờ Tý (0)
    expect(hours).toHaveLength(6);
    expect(hours.map((h) => h.chiIndex)).toEqual([0, 1, 4, 5, 7, 10]);

    const ratSlot = hours.find((h) => h.chiIndex === 0);
    const oxSlot = hours.find((h) => h.chiIndex === 1);
    expect(ratSlot?.isTopPick).toBe(false);
    expect(oxSlot?.isTopPick).toBe(true);
  });

  it('xuất đủ 3–5 việc Nên làm, 3–5 điều Kiêng kỵ, Mẹo hóa giải cho cả chế độ Tử Vi và Bát Tự', () => {
    const tuViAdvice = computeDailyAdvisory(
      { year: 2026, month: 2, day: 17 },
      {
        mode: 'tu-vi',
        yearChiIndex: 8,  // Tuổi Thân (Giáp Thân 2004)
        menhChiIndex: 2,  // Cung Mệnh tại Dần
        menhElement: 'thuy',
        subjectLabel: 'Tuổi Giáp Thân · Tuyền Trung Thủy',
      }
    );

    expect(tuViAdvice.shouldDoList.length).toBeGreaterThanOrEqual(3);
    expect(tuViAdvice.shouldDoList.length).toBeLessThanOrEqual(5);
    expect(tuViAdvice.shouldAvoidList.length).toBeGreaterThanOrEqual(3);
    expect(tuViAdvice.shouldAvoidList.length).toBeLessThanOrEqual(5);
    expect(tuViAdvice.auspiciousHours).toHaveLength(6);
    expect(tuViAdvice.dayNapAmName.length).toBeGreaterThan(3);
    expect(tuViAdvice.remedy.colors.length).toBeGreaterThan(5);
    expect(tuViAdvice.remedy.bestHoursText).toContain('Giờ');

    const batTuAdvice = computeDailyAdvisory(
      { year: 2026, month: 5, day: 10 },
      {
        mode: 'bat-tu',
        yearChiIndex: 4,
        dayChiIndex: 2,
        dayMasterElement: 'moc',
        favorableElements: ['thuy', 'hoa'],
        unfavorableElement: 'kim',
        subjectLabel: 'Nhật Chủ Giáp Mộc',
      }
    );

    expect(['rat-thuan', 'binh-hoa', 'can-than-trong']).toContain(
      batTuAdvice.harmonyLevel
    );
    expect(batTuAdvice.shouldDoList).toHaveLength(4);
    expect(batTuAdvice.shouldAvoidList).toHaveLength(4);
    expect(batTuAdvice.harmonyRationale.length).toBeGreaterThan(20);
  });
});

describe('Luận giải chuyên sâu Tử Vi & Bát Tự', () => {
  it('tu-vi-interpretation xuất đủ Tổng quan Mệnh–Thân–Cục, 4 Cung trọng yếu và chi tiết cung chọn', () => {
    const chart = computeTuViChart({
      date: { year: 2004, month: 6, day: 15 },
      time: { hour: 10, minute: 0 },
      gender: 'nam',
    });

    const deep = interpretTuViChart(chart);
    expect(deep.menhBaseElement).toBe('thuy'); // Giáp Thân = Tuyền Trung Thủy
    expect(deep.overview.napAmTitle).toContain('Tuyền Trung Thủy');
    expect(deep.overview.thanTitle.length).toBeGreaterThan(5);
    expect(deep.fourKeyPalaces).toHaveLength(4);
    expect(deep.fourKeyPalaces.map((p) => p.palaceId)).toEqual([
      'menh',
      'quan-loc',
      'tai-bach',
      'phu-the',
    ]);

    for (const kp of deep.fourKeyPalaces) {
      expect(kp.paragraphs[0].length).toBeGreaterThan(40);
      expect(kp.paragraphs[1].length).toBeGreaterThan(30);
    }

    const inspected = inspectSelectedTuViPalace(chart, chart.menhChiIndex);
    expect(inspected.palaceName).toBe('Mệnh');
    expect(inspected.conjoinedPalaces).toHaveLength(3);
  });

  it('bat-tu-interpretation giải mã đủ Nhật Chủ, Ngũ Hành Vượng–Suy, Dụng/Hỷ Thần và 10 Thập Thần', () => {
    const chart = computeBatTuChart({
      date: { year: 2000, month: 2, day: 5 },
      time: { hour: 10, minute: 0 },
    });

    const deep = interpretBatTuChart(chart);
    expect(deep.dayMaster.corePersonality.length).toBeGreaterThan(40);
    expect(deep.elementBreakdown).toHaveLength(5);
    expect(deep.dungThan.application.careers.length).toBeGreaterThan(20);
    expect(deep.prominentThapThan.length).toBeGreaterThanOrEqual(1);

    // Kiểm tra ánh xạ đầy đủ 10 Thập Thần từ Nhật Chủ Giáp Mộc (canIndex = 0)
    const allTen = Array.from({ length: 10 }, (_, idx) =>
      resolveThapThan(0, idx)
    );
    expect(new Set(allTen).size).toBe(10);
  });
});
