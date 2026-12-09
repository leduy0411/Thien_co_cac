/**
 * Quy tắc chọn lời giải Chu Dịch của Chu Hy (Dịch Học Khải Mông — 朱熹 易學啟蒙):
 * - 0 hào động: Xem Thoán Từ (Quái Từ) của Quẻ Chủ.
 * - 1 hào động: Xem Hào Từ của hào động đó ở Quẻ Chủ.
 * - 2 hào động: Xem Hào Từ của cả 2 hào động ở Quẻ Chủ, lấy hào Ở TRÊN làm chính.
 * - 3 hào động: Xem Thoán Từ của cả Quẻ Chủ và Quẻ Biến, lấy Quẻ Chủ làm chính (tiền bán/thể), Quẻ Biến làm phụ (hậu bán/dụng).
 * - 4 hào động: Xem Hào Từ của 2 hào TĨNH ở Quẻ Biến, lấy hào Ở DƯỚI làm chính.
 * - 5 hào động: Xem Hào Từ của 1 hào TĨNH duy nhất ở Quẻ Biến.
 * - 6 hào động: Nếu Quẻ Chủ là Thuần Càn -> xem lời Dụng Cửu; nếu Thuần Khôn -> xem lời Dụng Lục; các quẻ khác -> xem Thoán Từ của Quẻ Biến.
 */

export interface ClassicalTextBlock {
  han: string;
  phien_am: string;
  dich: string;
  giai_thich: string;
}

export interface ClassicalLineEntry extends ClassicalTextBlock {
  vi_tri: 1 | 2 | 3 | 4 | 5 | 6;
  ten: string;
}

export interface HexagramAspects {
  congViec: string;
  taiChinh: string;
  tinhCam: string;
  sucKhoe: string;
}

export interface ClassicalHexagramEntry {
  so: number;
  ten: string;
  ten_han: string;
  thuong_quai: string;
  ha_quai: string;
  ma: string;
  tom_tat: string;
  giaiNghiaDoiThuong: string;
  nenLam: string[];
  khongNenLam: string[];
  khiaCanh: HexagramAspects;
  thoan_tu: ClassicalTextBlock;
  dai_tuong: ClassicalTextBlock;
  hao: ClassicalLineEntry[];
  dung_cuu?: ClassicalTextBlock;
  dung_luc?: ClassicalTextBlock;
}

export interface SelectedClassicalQuote {
  role: 'chinh' | 'phu';
  sourceHexagram: 'que-chu' | 'que-bien';
  sourceLabel: string;
  heading: string;
  text: ClassicalTextBlock;
}

export interface ChuHySelectionResult {
  movingCount: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  ruleTitle: string;
  ruleExplanation: string;
  adviceShiftNote: string;
  quotes: SelectedClassicalQuote[];
}

export interface ChuHyRecommendation {
  selection: ChuHySelectionResult;
  primaryLinePosition: 1 | 2 | 3 | 4 | 5 | 6 | null;
  primarySource: 'que-chu' | 'que-bien';
}

const ALL_POSITIONS: ReadonlyArray<1 | 2 | 3 | 4 | 5 | 6> = [1, 2, 3, 4, 5, 6];

function findLine(
  hex: ClassicalHexagramEntry,
  pos: 1 | 2 | 3 | 4 | 5 | 6
): ClassicalLineEntry {
  return (
    hex.hao.find((h) => h.vi_tri === pos) ??
    hex.hao[pos - 1] ??
    hex.hao[0]
  );
}

/**
 * Áp dụng đúng quy tắc Chu Hy để chọn Lời Thoán / Lời Hào / Dụng Cửu / Dụng Lục làm trọng tâm luận giải.
 */
export function selectChuHyReading(params: {
  primary: ClassicalHexagramEntry;
  changed: ClassicalHexagramEntry | null;
  movingPositions: ReadonlyArray<1 | 2 | 3 | 4 | 5 | 6>;
}): ChuHySelectionResult {
  const { primary, changed } = params;
  const moving = [...params.movingPositions].sort((a, b) => a - b);
  const count = moving.length as 0 | 1 | 2 | 3 | 4 | 5 | 6;
  const staticPositions = ALL_POSITIONS.filter((p) => !moving.includes(p));

  if (count === 0 || !changed) {
    return {
      movingCount: 0,
      ruleTitle: 'Phép Chu Hy: Không Có Hào Động (Quẻ Tĩnh)',
      ruleExplanation:
        'Cả sáu hào đều tĩnh (không có hào 6 hay hào 9). Theo Chu Hy, lấy Lời Thoán (Quái Từ) và Lời Đại Tượng của Quẻ Chủ làm trục luận giải chính.',
      adviceShiftNote:
        'Khí cục sự việc đang ổn định, chưa có biến số xoay chiều đột ngột — bạn cứ bám sát tinh thần và lời khuyên hành động của Quẻ Chủ.',
      quotes: [
        {
          role: 'chinh',
          sourceHexagram: 'que-chu',
          sourceLabel: `Quẻ Chủ · ${primary.ten}`,
          heading: `Lời Thoán (Quái Từ) — ${primary.ten}`,
          text: primary.thoan_tu,
        },
      ],
    };
  }

  if (count === 1) {
    const pos = moving[0];
    const line = findLine(primary, pos);
    return {
      movingCount: 1,
      ruleTitle: `Phép Chu Hy: Một Hào Động (Hào ${pos} · ${line.ten})`,
      ruleExplanation: `Có duy nhất Hào ${pos} (${line.ten}) động. Theo Chu Hy, lấy chính Lời Hào ${line.ten} của Quẻ Chủ làm trọng tâm quyết đoán, tham chiếu thêm hướng chuyển sang Quẻ Biến ${changed.ten}.`,
      adviceShiftNote: `Hào ${pos} đang là nút thắt chuyển hóa của sự việc: hãy ưu tiên hành xử theo lời răn của hào ${line.ten}, đồng thời chuẩn bị sẵn tâm thế chuyển dần từ cục diện ${primary.ten} sang ${changed.ten}.`,
      quotes: [
        {
          role: 'chinh',
          sourceHexagram: 'que-chu',
          sourceLabel: `Quẻ Chủ · ${primary.ten}`,
          heading: `Hào ${pos} · ${line.ten} (${primary.ten})`,
          text: line,
        },
      ],
    };
  }

  if (count === 2) {
    const lowerPos = moving[0];
    const upperPos = moving[1];
    const upperLine = findLine(primary, upperPos);
    const lowerLine = findLine(primary, lowerPos);
    return {
      movingCount: 2,
      ruleTitle: `Phép Chu Hy: Hai Hào Động (Hào ${lowerPos} & Hào ${upperPos})`,
      ruleExplanation: `Có hai hào động là Hào ${lowerPos} và Hào ${upperPos}. Theo Chu Hy, đọc cả hai Lời Hào động ở Quẻ Chủ nhưng lấy hào ở trên (Hào ${upperPos} · ${upperLine.ten}) làm chính, hào dưới (Hào ${lowerPos} · ${lowerLine.ten}) làm phụ.`,
      adviceShiftNote: `Sự việc đang chịu đồng thời hai lực tác động: hãy xem diễn biến ở Hào ${lowerPos} là nguyên nhân mở đầu và lấy định hướng ở Hào ${upperPos} làm mũi nhọn điều chỉnh sang Quẻ Biến ${changed.ten}.`,
      quotes: [
        {
          role: 'chinh',
          sourceHexagram: 'que-chu',
          sourceLabel: `Quẻ Chủ · ${primary.ten} (Hào trên làm chính)`,
          heading: `Hào ${upperPos} · ${upperLine.ten} (${primary.ten})`,
          text: upperLine,
        },
        {
          role: 'phu',
          sourceHexagram: 'que-chu',
          sourceLabel: `Quẻ Chủ · ${primary.ten} (Hào dưới tham chiếu)`,
          heading: `Hào ${lowerPos} · ${lowerLine.ten} (${primary.ten})`,
          text: lowerLine,
        },
      ],
    };
  }

  if (count === 3) {
    return {
      movingCount: 3,
      ruleTitle: `Phép Chu Hy: Ba Hào Động (Hào ${moving.join(', ')})`,
      ruleExplanation: `Có ba hào động (nửa quẻ biến chuyển). Theo Chu Hy, không xét riêng từng hào mà hợp luận Lời Thoán của cả hai quẻ: lấy Lời Thoán Quẻ Chủ (${primary.ten}) chỉ giai đoạn hiện tại làm chính và Lời Thoán Quẻ Biến (${changed.ten}) chỉ xu thế sắp tới làm phụ.`,
      adviceShiftNote: `Cục diện đang ở ngưỡng chuyển pha rõ rệt (50% cũ – 50% mới): hiện tại vẫn giữ nền tảng hành động của ${primary.ten}, nhưng mọi bước đi trung hạn cần hướng dần theo lời khuyên của Quẻ Biến ${changed.ten}.`,
      quotes: [
        {
          role: 'chinh',
          sourceHexagram: 'que-chu',
          sourceLabel: `Quẻ Chủ · ${primary.ten} (Hiện tại · Chính)`,
          heading: `Lời Thoán Quẻ Chủ — ${primary.ten}`,
          text: primary.thoan_tu,
        },
        {
          role: 'phu',
          sourceHexagram: 'que-bien',
          sourceLabel: `Quẻ Biến · ${changed.ten} (Xu hướng · Phụ)`,
          heading: `Lời Thoán Quẻ Biến — ${changed.ten}`,
          text: changed.thoan_tu,
        },
      ],
    };
  }

  if (count === 4) {
    const lowerStatic = staticPositions[0];
    const upperStatic = staticPositions[1];
    const lowerLine = findLine(changed, lowerStatic);
    const upperLine = findLine(changed, upperStatic);
    return {
      movingCount: 4,
      ruleTitle: `Phép Chu Hy: Bốn Hào Động (Xem 2 Hào Tĩnh Quẻ Biến: Hào ${lowerStatic} & Hào ${upperStatic})`,
      ruleExplanation: `Quẻ biến động mạnh với 4 hào động, chỉ còn 2 hào tĩnh (${lowerStatic} và ${upperStatic}). Theo Chu Hy, chuyển sang đọc 2 Lời Hào tĩnh ở Quẻ Biến (${changed.ten}), lấy hào ở dưới (Hào ${lowerStatic} · ${lowerLine.ten}) làm chính.`,
      adviceShiftNote: `Hoàn cảnh đã chuyển dịch phần lớn sang trạng thái của Quẻ Biến ${changed.ten}: lời khuyên hành động hiện nên ưu tiên bám theo Quẻ Biến và điểm tựa bất biến tại Hào ${lowerStatic}.`,
      quotes: [
        {
          role: 'chinh',
          sourceHexagram: 'que-bien',
          sourceLabel: `Quẻ Biến · ${changed.ten} (Hào tĩnh dưới làm chính)`,
          heading: `Hào ${lowerStatic} · ${lowerLine.ten} (${changed.ten})`,
          text: lowerLine,
        },
        {
          role: 'phu',
          sourceHexagram: 'que-bien',
          sourceLabel: `Quẻ Biến · ${changed.ten} (Hào tĩnh trên tham chiếu)`,
          heading: `Hào ${upperStatic} · ${upperLine.ten} (${changed.ten})`,
          text: upperLine,
        },
      ],
    };
  }

  if (count === 5) {
    const onlyStatic = staticPositions[0];
    const line = findLine(changed, onlyStatic);
    return {
      movingCount: 5,
      ruleTitle: `Phép Chu Hy: Năm Hào Động (Xem 1 Hào Tĩnh Quẻ Biến: Hào ${onlyStatic})`,
      ruleExplanation: `Năm hào cùng động, chỉ còn duy nhất Hào ${onlyStatic} giữ nguyên. Theo Chu Hy, lấy chính Lời Hào ${onlyStatic} (${line.ten}) của Quẻ Biến (${changed.ten}) làm lời giải chủ đạo.`,
      adviceShiftNote: `Sự chuyển mình gần như toàn diện sang Quẻ Biến ${changed.ten}; Hào ${onlyStatic} là chốt giữ duy nhất còn ổn định, hãy lấy lời hào này cùng lời khuyên của Quẻ Biến để hành sự.`,
      quotes: [
        {
          role: 'chinh',
          sourceHexagram: 'que-bien',
          sourceLabel: `Quẻ Biến · ${changed.ten} (Hào tĩnh duy nhất)`,
          heading: `Hào ${onlyStatic} · ${line.ten} (${changed.ten})`,
          text: line,
        },
      ],
    };
  }

  // count === 6 (Cả 6 hào cùng động)
  if (primary.so === 1 && primary.dung_cuu) {
    return {
      movingCount: 6,
      ruleTitle: 'Phép Chu Hy: Lục Hào Toàn Động — Quẻ Thuần Càn (Xem Dụng Cửu)',
      ruleExplanation:
        'Cả sáu hào Dương của quẻ Thuần Càn đều động (toàn Cửu hóa Lục). Theo Chu Hy, riêng quẻ Càn dùng lời Dụng Cửu ("Kiến quần long vô thủ, cát") làm lời giải chính.',
      adviceShiftNote:
        'Thế cương cực chuyển sang nhu hòa: thời điểm này nên biết thu liễm cái tôi, không tranh làm người cầm đầu phô trương mà hiệp lực cùng tập thể thì đại cát.',
      quotes: [
        {
          role: 'chinh',
          sourceHexagram: 'que-chu',
          sourceLabel: 'Quẻ Thuần Càn · Dụng Cửu',
          heading: 'Dụng Cửu — Thuần Càn',
          text: primary.dung_cuu,
        },
        {
          role: 'phu',
          sourceHexagram: 'que-bien',
          sourceLabel: `Quẻ Biến · ${changed.ten}`,
          heading: `Lời Thoán Quẻ Biến — ${changed.ten}`,
          text: changed.thoan_tu,
        },
      ],
    };
  }

  if (primary.so === 2 && primary.dung_luc) {
    return {
      movingCount: 6,
      ruleTitle: 'Phép Chu Hy: Lục Hào Toàn Động — Quẻ Thuần Khôn (Xem Dụng Lục)',
      ruleExplanation:
        'Cả sáu hào Âm của quẻ Thuần Khôn đều động (toàn Lục hóa Cửu). Theo Chu Hy, riêng quẻ Khôn dùng lời Dụng Lục ("Lợi vĩnh trinh") làm lời giải chính.',
      adviceShiftNote:
        'Thế nhu thuận toàn phần chuyển sang dương cương: giữ vững sự chính trực lâu bền, kiên tâm đi đường dài sẽ thu được kết quả vững chãi.',
      quotes: [
        {
          role: 'chinh',
          sourceHexagram: 'que-chu',
          sourceLabel: 'Quẻ Thuần Khôn · Dụng Lục',
          heading: 'Dụng Lục — Thuần Khôn',
          text: primary.dung_luc,
        },
        {
          role: 'phu',
          sourceHexagram: 'que-bien',
          sourceLabel: `Quẻ Biến · ${changed.ten}`,
          heading: `Lời Thoán Quẻ Biến — ${changed.ten}`,
          text: changed.thoan_tu,
        },
      ],
    };
  }

  return {
    movingCount: 6,
    ruleTitle: `Phép Chu Hy: Cả Sáu Hào Đều Động (Xem Lời Thoán Quẻ Biến ${changed.ten})`,
    ruleExplanation: `Cả sáu hào đều biến đổi sang trạng thái ngược lại (thành Quẻ Biến ${changed.ten}). Theo Chu Hy, với các quẻ ngoài Càn và Khôn, lấy trực tiếp Lời Thoán của Quẻ Biến (${changed.ten}) làm trọng tâm luận giải.`,
    adviceShiftNote: `Cục diện đảo chiều trọn vẹn từ ${primary.ten} sang ${changed.ten}: hãy mạnh dạn khép lại cách làm cũ và áp dụng trọn bộ lời khuyên hành động của Quẻ Biến.`,
    quotes: [
      {
        role: 'chinh',
        sourceHexagram: 'que-bien',
        sourceLabel: `Quẻ Biến · ${changed.ten} (Toàn biến làm chính)`,
        heading: `Lời Thoán Quẻ Biến — ${changed.ten}`,
        text: changed.thoan_tu,
      },
      {
        role: 'phu',
        sourceHexagram: 'que-chu',
        sourceLabel: `Quẻ Chủ · ${primary.ten} (Khởi điểm ban đầu)`,
        heading: `Lời Thoán Quẻ Chủ — ${primary.ten}`,
        text: primary.thoan_tu,
      },
    ],
  };
}

/**
 * Xác định hào chính ("Hào nên đọc") và phần lời cần mở theo quy tắc Chu Hy,
 * bọc quanh `selectChuHyReading` mà không làm thay đổi phép tính Kinh Dịch.
 */
export function chonLoiGiai(params: {
  primary: ClassicalHexagramEntry;
  changed: ClassicalHexagramEntry | null;
  movingPositions: ReadonlyArray<1 | 2 | 3 | 4 | 5 | 6>;
}): ChuHyRecommendation {
  const selection = selectChuHyReading(params);
  const moving = [...params.movingPositions].sort((a, b) => a - b);
  const count = moving.length;
  const staticPositions = ALL_POSITIONS.filter((p) => !moving.includes(p));

  if (count === 1) {
    return {
      selection,
      primaryLinePosition: moving[0],
      primarySource: 'que-chu',
    };
  }
  if (count === 2) {
    return {
      selection,
      primaryLinePosition: moving[1],
      primarySource: 'que-chu',
    };
  }
  if (count === 4 && params.changed) {
    return {
      selection,
      primaryLinePosition: staticPositions[0] ?? null,
      primarySource: 'que-bien',
    };
  }
  if (count === 5 && params.changed) {
    return {
      selection,
      primaryLinePosition: staticPositions[0] ?? null,
      primarySource: 'que-bien',
    };
  }

  const primaryQuote = selection.quotes[0];
  return {
    selection,
    primaryLinePosition: null,
    primarySource: primaryQuote?.sourceHexagram ?? 'que-chu',
  };
}
