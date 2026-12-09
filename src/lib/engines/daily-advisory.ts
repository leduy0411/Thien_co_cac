import type { CanChiPillar, NguHanh, SolarDate } from '@/lib/engines/types';
import { DIA_CHI, getNapAmFromCanChi } from '@/lib/engines/can-chi';
import { formatLunarDate, solarToLunar } from '@/lib/engines/lunar-calendar';
import { validateSolarDate } from '@/lib/engines/time';

function posMod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

export type TrucId =
  | 'kien'
  | 'tru'
  | 'man'
  | 'binh'
  | 'dinh'
  | 'chap'
  | 'pha'
  | 'nguy'
  | 'thanh'
  | 'thu'
  | 'khai'
  | 'be';

export interface TrucMeta {
  id: TrucId;
  name: string;
  nature: 'cat' | 'binh' | 'hung';
  score: number;
  meaning: string;
  shouldDo: readonly [string, string];
  shouldAvoid: readonly [string, string];
}

export const THAP_NHI_TRUC: readonly TrucMeta[] = [
  {
    id: 'kien',
    name: 'Trực Kiến',
    nature: 'binh',
    score: 1,
    meaning: 'Khí dương mới khởi, hợp mở đầu việc vừa sức và đi gặp gỡ đối tác.',
    shouldDo: [
      'Lên đề cương công việc mới, gửi lời đề nghị hợp tác hoặc đi khảo sát thực tế',
      'Rèn luyện thể chất, sắp xếp lại lịch trình làm việc cho tuần mới',
    ],
    shouldAvoid: [
      'Không nên động thổ, đào xới sửa chữa lớn hoặc vội vàng dốc toàn lực vốn liếng',
      'Tránh ép buộc người khác làm theo ý mình trong buổi đầu thương lượng',
    ],
  },
  {
    id: 'tru',
    name: 'Trực Trừ',
    nature: 'cat',
    score: 1,
    meaning: 'Khí thanh lọc, rất tốt để dọn bỏ rườm rà, hóa giải khúc mắc và chăm sóc sức khỏe.',
    shouldDo: [
      'Dọn dẹp bàn làm việc, thanh lý đồ cũ, rà soát và tất toán các khoản tồn đọng',
      'Thăm khám sức khỏe, nghỉ dưỡng thanh lọc cơ thể hoặc trò chuyện tháo gỡ hiểu lầm',
    ],
    shouldAvoid: [
      'Hạn chế ký kết đầu tư mạo hiểm hoặc nhận lời bảo lãnh tài chính cho người khác',
      'Tránh ôm đồm thêm việc mới khi việc cũ chưa thu xếp gọn gàng',
    ],
  },
  {
    id: 'man',
    name: 'Trực Mãn',
    nature: 'cat',
    score: 2,
    meaning: 'Khí đầy đặn sung túc, thuận lợi cho sum họp, cầu tài và mở rộng giao hảo.',
    shouldDo: [
      'Tổ chức gặp mặt gia đình, tri ân khách hàng hoặc mở bán sản phẩm, dịch vụ mới',
      'Tổng kết thành quả, trích lập quỹ tiết kiệm và củng cố nguồn thu ổn định',
    ],
    shouldAvoid: [
      'Kiêng tranh chấp hơn thua lời nói hoặc đẩy mâu thuẫn nhỏ thành kiện tụng',
      'Không nên chủ quan tự mãn mà bỏ qua khâu kiểm tra chi tiết hồ sơ',
    ],
  },
  {
    id: 'binh',
    name: 'Trực Bình',
    nature: 'binh',
    score: 1,
    meaning: 'Khí quân bình êm ả, hợp thương lượng ôn hòa, chỉnh trang nhà cửa và giữ nhịp đều.',
    shouldDo: [
      'Đàm phán trên tinh thần đôi bên cùng có lợi, phân chia công việc công bằng',
      'Tu sửa vật dụng nhỏ trong nhà, chăm sóc cây cối và đọc sách bồi đắp chuyên môn',
    ],
    shouldAvoid: [
      'Tránh phô trương quá mức hoặc đòi hỏi kết quả đột biến ngay trong ngày',
      'Không nên thiên vị hay quyết định cảm tính khi xử lý việc tập thể',
    ],
  },
  {
    id: 'dinh',
    name: 'Trực Định',
    nature: 'cat',
    score: 2,
    meaning: 'Khí an định vững chãi, rất hợp chốt thỏa thuận dài hạn, học tập và lập quy ước.',
    shouldDo: [
      'Ký kết hợp đồng đã thẩm định kỹ, chốt kế hoạch dài hạn hoặc đăng ký khóa học mới',
      'Dành thời gian tĩnh tâm nghiên cứu sâu một chuyên đề đòi hỏi sự tập trung cao',
    ],
    shouldAvoid: [
      'Không nên thay đổi phương án vào phút chót hoặc xáo trộn nhân sự đột ngột',
      'Hạn chế tranh luận gay gắt hay đi xa gấp gáp không có lịch trình trước',
    ],
  },
  {
    id: 'chap',
    name: 'Trực Chấp',
    nature: 'binh',
    score: 0,
    meaning: 'Khí thủ giữ kỷ cương, thuận cho bảo toàn thành quả và kiểm soát chất lượng.',
    shouldDo: [
      'Kiểm tra sổ sách thu chi, sao lưu tài liệu quan trọng và giữ đúng kỷ luật cá nhân',
      'Bồi dưỡng nhân sự nội bộ, hoàn thiện kỹ năng đang theo đuổi dở dang',
    ],
    shouldAvoid: [
      'Kiêng chi tiêu phóng tay, cho vay mượn lớn hoặc mở kho xuất vốn liều lĩnh',
      'Tránh cố chấp bảo thủ, hãy lắng nghe góc nhìn phản biện trước khi bác bỏ',
    ],
  },
  {
    id: 'pha',
    name: 'Trực Phá',
    nature: 'hung',
    score: -2,
    meaning: 'Khí xung phá mạnh, hợp tháo gỡ cái cũ lỗi thời nhưng kỵ mở việc trọng đại.',
    shouldDo: [
      'Mạnh dạn cắt bỏ thói quen xấu, hủy bỏ quy trình rườm rà không còn hiệu quả',
      'Kiểm tra lỗi kỹ thuật, sửa chữa hỏng hóc và giữ tâm thế điềm tĩnh quan sát',
    ],
    shouldAvoid: [
      'Không nên khai trương, cưới hỏi, ký hợp đồng lớn hay góp vốn làm ăn trong ngày này',
      'Tuyệt đối tránh nóng giận nói lời tuyệt tình làm rạn nứt quan hệ lâu năm',
    ],
  },
  {
    id: 'nguy',
    name: 'Trực Nguy',
    nature: 'hung',
    score: -2,
    meaning: 'Khí chênh vênh nhạy cảm, cần lấy sự cẩn trọng và an toàn làm đầu.',
    shouldDo: [
      'Làm các công việc quen thuộc, rà soát phương án dự phòng rủi ro và nghỉ ngơi sớm',
      'Thực hành thiền định, đọc sách hoặc chăm sóc đời sống tinh thần tại gia',
    ],
    shouldAvoid: [
      'Kiêng đầu cơ lướt sóng, ký giấy tờ cam kết phức tạp hoặc tham gia trò mạo hiểm',
      'Hạn chế đi khuya, di chuyển đường xa thiếu chuẩn bị hoặc thức quá muộn',
    ],
  },
  {
    id: 'thanh',
    name: 'Trực Thành',
    nature: 'cat',
    score: 2,
    meaning: 'Khí thành tựu hội tụ, đại lợi cho ký kết, cầu học, giao dịch và gặp quý nhân.',
    shouldDo: [
      'Hoàn tất thương vụ, nộp hồ sơ ứng tuyển, ra mắt dự án hoặc gặp gỡ bậc tiền bối',
      'Khai giảng, nhập học, chia sẻ tri thức và kết nối đối tác chiến lược',
    ],
    shouldAvoid: [
      'Tránh thưa kiện, hơn thua tiểu tiết làm hao tổn hòa khí đang hanh thông',
      'Không nên hứa hẹn vượt quá khả năng thực thi thực tế của bản thân',
    ],
  },
  {
    id: 'thu',
    name: 'Trực Thu',
    nature: 'cat',
    score: 1,
    meaning: 'Khí thu liễm quy tụ, hợp thu hoạch thành quả, thu hồi công nợ và tích lũy.',
    shouldDo: [
      'Đôn đốc thu hồi công nợ, chốt sổ doanh thu, cất giữ tài sản vào nơi an toàn',
      'Đúc kết kinh nghiệm sau một chặng làm việc, ghi chép lại bài học quý',
    ],
    shouldAvoid: [
      'Không thuận để khởi công rầm rộ hay giải ngân khoản đầu tư dàn trải mới',
      'Tránh phung phí thời gian vào những cuộc vui xã giao kéo dài không mục đích',
    ],
  },
  {
    id: 'khai',
    name: 'Trực Khai',
    nature: 'cat',
    score: 2,
    meaning: 'Khí khai thông rộng mở, cát lợi cho khai trương, xuất hành và mở lối tư duy mới.',
    shouldDo: [
      'Khai mở kế hoạch mới, gặp gỡ khách hàng mới, đi công tác hoặc mở rộng mạng lưới',
      'Đón nhận ý tưởng sáng tạo, bắt đầu khóa học kỹ năng hoặc làm mới không gian sống',
    ],
    shouldAvoid: [
      'Tránh giấu giếm thông tin thiếu minh bạch khi làm việc chung với cộng sự',
      'Không nên phân tán năng lượng vào quá nhiều đầu việc cùng một lúc',
    ],
  },
  {
    id: 'be',
    name: 'Trực Bế',
    nature: 'binh',
    score: 0,
    meaning: 'Khí thu tàng khép kín, hợp hoàn thiện việc nội bộ và dưỡng tâm tích sức.',
    shouldDo: [
      'Khép lại các đầu việc còn dang dở, bảo trì thiết bị và củng cố hậu phương gia đình',
      'Nghỉ ngơi phục hồi năng lượng, suy ngẫm chiều sâu trước khi bước sang chu kỳ mới',
    ],
    shouldAvoid: [
      'Kiêng khai trương, mở chi nhánh mới, động thổ hoặc vay mượn khoản tiền lớn',
      'Tránh ép bản thân đưa ra quyết định vội vã khi thông tin chưa sáng tỏ',
    ],
  },
];

export type ChiRelationType =
  | 'luc-hop'
  | 'tam-hop'
  | 'luc-xung'
  | 'tuong-hai'
  | 'tuong-hinh'
  | 'binh-hoa';

export interface ChiRelationResult {
  type: ChiRelationType;
  label: string;
  score: number;
  summary: string;
}

const LUC_HOP_PAIRS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],   // Tý – Sửu
  [2, 11],  // Dần – Hợi
  [3, 10],  // Mão – Tuất
  [4, 9],   // Thìn – Dậu
  [5, 8],   // Tỵ – Thân
  [6, 7],   // Ngọ – Mùi
];

const TUONG_HAI_PAIRS: ReadonlyArray<readonly [number, number]> = [
  [0, 7],   // Tý – Mùi
  [1, 6],   // Sửu – Ngọ
  [2, 5],   // Dần – Tỵ
  [3, 4],   // Mão – Thìn
  [8, 11],  // Thân – Hợi
  [9, 10],  // Dậu – Tuất
];

function isPairMatch(
  a: number,
  b: number,
  list: ReadonlyArray<readonly [number, number]>
): boolean {
  return list.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

function isTuongHinh(a: number, b: number): boolean {
  if ((a === 0 && b === 3) || (a === 3 && b === 0)) return true; // Tý – Mão
  const voAn = [2, 5, 8]; // Dần – Tỵ – Thân
  if (a !== b && voAn.includes(a) && voAn.includes(b)) return true;
  const triThe = [1, 10, 7]; // Sửu – Tuất – Mùi
  if (a !== b && triThe.includes(a) && triThe.includes(b)) return true;
  const tuHinh = [4, 6, 9, 11]; // Thìn, Ngọ, Dậu, Hợi tự hình
  if (a === b && tuHinh.includes(a)) return true;
  return false;
}

export function evaluateChiRelation(
  dayChiIndex: number,
  subjectChiIndex: number,
  subjectRoleName: string
): ChiRelationResult {
  const a = posMod(dayChiIndex, 12);
  const b = posMod(subjectChiIndex, 12);
  const dayChi = DIA_CHI[a];
  const subChi = DIA_CHI[b];

  if (isPairMatch(a, b, LUC_HOP_PAIRS)) {
    return {
      type: 'luc-hop',
      label: `Nhị Hợp (${dayChi} – ${subChi})`,
      score: 2,
      summary: `Địa Chi ngày ${dayChi} Lục Hợp với ${subjectRoleName} (${subChi}), nhân duyên thuận hòa, dễ gặp người hỗ trợ.`,
    };
  }

  if (a !== b && posMod(a - b, 4) === 0) {
    return {
      type: 'tam-hop',
      label: `Tam Hợp (${dayChi} – ${subChi})`,
      score: 2,
      summary: `Địa Chi ngày ${dayChi} nằm trong cục Tam Hợp với ${subjectRoleName} (${subChi}), mưu sự phối hợp ăn ý và hanh thông.`,
    };
  }

  if (posMod(a + 6, 12) === b) {
    return {
      type: 'luc-xung',
      label: `Lục Xung (${dayChi} – ${subChi})`,
      score: -2,
      summary: `Địa Chi ngày ${dayChi} xung trực diện với ${subjectRoleName} (${subChi}), dễ có biến động lịch trình hoặc va chạm quan điểm.`,
    };
  }

  if (isPairMatch(a, b, TUONG_HAI_PAIRS)) {
    return {
      type: 'tuong-hai',
      label: `Tương Hại (${dayChi} – ${subChi})`,
      score: -1,
      summary: `Địa Chi ngày ${dayChi} Tương Hại với ${subjectRoleName} (${subChi}), nên diễn đạt rõ ràng để tránh hiểu lầm đáng tiếc.`,
    };
  }

  if (isTuongHinh(a, b)) {
    return {
      type: 'tuong-hinh',
      label: `Tương Hình (${dayChi} – ${subChi})`,
      score: -1,
      summary: `Địa Chi ngày ${dayChi} vướng Tương Hình với ${subjectRoleName} (${subChi}), cần giữ tâm bình tĩnh, tránh tự tạo áp lực gấp gáp.`,
    };
  }

  return {
    type: 'binh-hoa',
    label: `Bình Hòa (${dayChi} – ${subChi})`,
    score: 0,
    summary: `Địa Chi ngày ${dayChi} bình hòa với ${subjectRoleName} (${subChi}), nhịp sinh hoạt ổn định, tiến độ tùy thuộc sự chủ động của bạn.`,
  };
}

const GENERATES: Record<NguHanh, NguHanh> = {
  kim: 'thuy',
  thuy: 'moc',
  moc: 'hoa',
  hoa: 'tho',
  tho: 'kim',
};

const OVERCOMES: Record<NguHanh, NguHanh> = {
  kim: 'moc',
  moc: 'tho',
  tho: 'thuy',
  thuy: 'hoa',
  hoa: 'kim',
};

const ELEMENT_VI: Record<NguHanh, string> = {
  kim: 'Kim',
  moc: 'Mộc',
  thuy: 'Thủy',
  hoa: 'Hỏa',
  tho: 'Thổ',
};

const ELEMENT_REMEDY_META: Record<
  NguHanh,
  {
    colors: string;
    direction: string;
    habit: string;
  }
> = {
  kim: {
    colors: 'Trắng ngà, ghi sáng, ánh kim hoặc vàng đồng nhạt',
    direction: 'Hướng Tây hoặc Tây Bắc',
    habit: 'Giữ bàn làm việc tinh gọn, viết danh sách ưu tiên ngắn gọn trước khi bắt tay vào việc',
  },
  moc: {
    colors: 'Xanh lá trầm, xanh ngọc bích hoặc nâu gỗ mộc',
    direction: 'Hướng Đông hoặc Đông Nam',
    habit: 'Đi bộ ngắn gần cây xanh, mở cửa đón gió thoáng để khơi thông sự sáng tạo',
  },
  thuy: {
    colors: 'Xanh chàm, xanh dương sẫm hoặc đen mực',
    direction: 'Hướng Bắc',
    habit: 'Uống đủ nước ấm, lắng nghe nhiều hơn trong các cuộc trao đổi cần sự mềm dẻo',
  },
  hoa: {
    colors: 'Đỏ chu sa trầm, cam đất hoặc tím mận ấm',
    direction: 'Hướng Nam',
    habit: 'Làm việc ở nơi đủ ánh sáng ấm áp, khởi động những việc cần quyết đoán vào buổi sáng',
  },
  tho: {
    colors: 'Vàng đất, nâu trầm, màu be giấy dó',
    direction: 'Hướng Đông Bắc hoặc Tây Nam',
    habit: 'Giữ nhịp ăn ngủ đúng giờ, hoàn thành trọn vẹn từng việc thay vì ôm đồm nhiều mối',
  },
};

const CHI_HOUR_RANGES = [
  '23:00–00:59',
  '01:00–02:59',
  '03:00–04:59',
  '05:00–06:59',
  '07:00–08:59',
  '09:00–10:59',
  '11:00–12:59',
  '13:00–14:59',
  '15:00–16:59',
  '17:00–18:59',
  '19:00–20:59',
  '21:00–22:59',
] as const;

const HOANG_DAO_STAR_NAMES = [
  'Thanh Long',
  'Minh Đường',
  'Kim Quỹ',
  'Thiên Đức',
  'Ngọc Đường',
  'Tư Mệnh',
] as const;

export interface AuspiciousHourSlot {
  chiIndex: number;
  chiName: string;
  starName: string;
  range: string;
  isTopPick: boolean;
}

/**
 * Tính 6 khung Giờ Hoàng Đạo trong ngày theo quy tắc Thanh Long khởi giờ,
 * đánh dấu khung giờ đẹp nhất (không xung với tuổi người xem).
 */
export function computeAuspiciousHoursForDay(
  dayChiIndex: number,
  viewerYearChiIndex?: number
): AuspiciousHourSlot[] {
  const startMap = [8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6];
  const startChi = startMap[posMod(dayChiIndex, 12)];
  const offsets = [0, 1, 4, 5, 7, 10];

  const slots = offsets
    .map((off, idx) => {
      const chiIdx = posMod(startChi + off, 12);
      const isClashingViewer =
        viewerYearChiIndex !== undefined &&
        posMod(chiIdx + 6, 12) === posMod(viewerYearChiIndex, 12);
      return {
        chiIndex: chiIdx,
        chiName: DIA_CHI[chiIdx],
        starName: HOANG_DAO_STAR_NAMES[idx],
        range: CHI_HOUR_RANGES[chiIdx],
        isTopPick: !isClashingViewer,
      };
    })
    .sort((a, b) => a.chiIndex - b.chiIndex);

  return slots;
}

/**
 * Tính Trực của ngày theo tháng Âm lịch (Tháng Giêng = Dần, ngày trùng Chi tháng là Trực Kiến).
 */
export function computeTrucForLunarDay(
  lunarMonth: number,
  dayChiIndex: number
): TrucMeta {
  const monthChiIndex = posMod(lunarMonth + 1, 12);
  const trucIdx = posMod(dayChiIndex - monthChiIndex, 12);
  return THAP_NHI_TRUC[trucIdx];
}

export type DailyAdvisorySubject =
  | {
      mode: 'tu-vi';
      yearChiIndex: number;
      menhChiIndex: number;
      menhElement: NguHanh;
      subjectLabel: string;
    }
  | {
      mode: 'bat-tu';
      yearChiIndex: number;
      dayChiIndex: number;
      dayMasterElement: NguHanh;
      favorableElements: readonly NguHanh[];
      unfavorableElement: NguHanh;
      subjectLabel: string;
    };

export type HarmonyLevel = 'rat-thuan' | 'binh-hoa' | 'can-than-trong';

export interface DailyAdvisoryResult {
  solarDate: SolarDate;
  lunarDateFormatted: string;
  dayPillar: CanChiPillar;
  monthPillar: CanChiPillar;
  yearPillar: CanChiPillar;
  dayNapAmName: string;
  dayNapAmElement: NguHanh;
  truc: TrucMeta;
  chiRelation: ChiRelationResult;
  elementRelationLabel: string;
  elementRelationDetail: string;
  harmonyLevel: HarmonyLevel;
  harmonyTitle: string;
  harmonyRationale: string;
  shouldDoList: string[];
  shouldAvoidList: string[];
  remedy: {
    elementName: string;
    colors: string;
    direction: string;
    habit: string;
    bestHoursText: string;
  };
  auspiciousHours: AuspiciousHourSlot[];
}

/**
 * Tìm hành Thông Quan hòa giải khi ngày và mệnh xung khắc, hoặc hành sinh trợ tốt nhất.
 */
function pickRemedyElement(
  dayEl: NguHanh,
  subject: DailyAdvisorySubject
): NguHanh {
  if (subject.mode === 'bat-tu' && subject.favorableElements.length > 0) {
    return subject.favorableElements[0];
  }

  const targetEl =
    subject.mode === 'tu-vi' ? subject.menhElement : subject.dayMasterElement;

  // Nếu hành ngày khắc Bản Mệnh -> dùng hành Thông Quan (dayEl sinh bridgeEl, bridgeEl sinh targetEl)
  if (OVERCOMES[dayEl] === targetEl) {
    return GENERATES[dayEl];
  }
  // Nếu Bản Mệnh khắc hành ngày -> dùng hành sinh cho ngày hoặc sinh cho Bản Mệnh
  if (OVERCOMES[targetEl] === dayEl) {
    return GENERATES[targetEl];
  }
  // Mặc định ưu tiên hành tương sinh cho Bản Mệnh (Ấn hành)
  const parentEntry = (Object.keys(GENERATES) as NguHanh[]).find(
    (k) => GENERATES[k] === targetEl
  );
  return parentEntry ?? targetEl;
}

export function computeDailyAdvisory(
  targetDate: SolarDate,
  subject: DailyAdvisorySubject
): DailyAdvisoryResult {
  validateSolarDate(targetDate);

  const lunar = solarToLunar(targetDate);
  const dayPillar = lunar.dayPillar;
  const dayNapAm = getNapAmFromCanChi(dayPillar.canIndex, dayPillar.chiIndex);
  const truc = computeTrucForLunarDay(lunar.month, dayPillar.chiIndex);

  // So sánh Địa Chi
  const primaryChiRelation =
    subject.mode === 'tu-vi'
      ? evaluateChiRelation(dayPillar.chiIndex, subject.yearChiIndex, 'Địa Chi tuổi')
      : evaluateChiRelation(dayPillar.chiIndex, subject.dayChiIndex, 'Chi Ngày bản mệnh');

  const secondaryChiRelation =
    subject.mode === 'tu-vi'
      ? evaluateChiRelation(dayPillar.chiIndex, subject.menhChiIndex, 'cung Mệnh')
      : evaluateChiRelation(dayPillar.chiIndex, subject.yearChiIndex, 'Địa Chi năm sinh');

  const chiRelation =
    Math.abs(primaryChiRelation.score) >= Math.abs(secondaryChiRelation.score)
      ? primaryChiRelation
      : secondaryChiRelation;

  // So sánh Ngũ Hành
  let elementScore = 0;
  let elementRelationLabel = '';
  let elementRelationDetail = '';
  let elementDoAdvice = '';
  let elementAvoidAdvice = '';

  const dayPrimaryEl: NguHanh =
    subject.mode === 'tu-vi' ? dayNapAm.element : dayPillar.canElement;

  if (subject.mode === 'tu-vi') {
    const menhEl = subject.menhElement;
    if (GENERATES[dayPrimaryEl] === menhEl) {
      elementScore = 2;
      elementRelationLabel = `Ngũ Hành Tương Sinh (${ELEMENT_VI[dayPrimaryEl]} sinh ${ELEMENT_VI[menhEl]})`;
      elementRelationDetail = `Nạp Âm ngày (${dayNapAm.name}) sinh trợ trực tiếp cho Bản Mệnh hành ${ELEMENT_VI[menhEl]}, tinh thần sáng suốt và dễ được trợ lực.`;
      elementDoAdvice = 'Chủ động trình bày ý tưởng quan trọng hoặc nhờ sự cố vấn từ người có kinh nghiệm';
      elementAvoidAdvice = 'Tránh chần chừ bỏ lỡ nhịp thuận lợi trong các cuộc hẹn đã lên lịch';
    } else if (dayPrimaryEl === menhEl) {
      elementScore = 1;
      elementRelationLabel = `Ngũ Hành Tỷ Hòa (Đồng hành ${ELEMENT_VI[menhEl]})`;
      elementRelationDetail = `Khí ngày ${dayNapAm.name} đồng hành với Bản Mệnh hành ${ELEMENT_VI[menhEl]}, giúp bạn giữ vững lập trường và tự chủ công việc.`;
      elementDoAdvice = 'Hợp tác cùng đồng nghiệp đồng chí hướng, giải quyết dứt điểm việc chuyên môn';
      elementAvoidAdvice = 'Tránh cứng nhắc áp đặt góc nhìn cá nhân khi làm việc nhóm';
    } else if (GENERATES[menhEl] === dayPrimaryEl) {
      elementScore = 0;
      elementRelationLabel = `Bản Mệnh Sinh Xuất (${ELEMENT_VI[menhEl]} sinh ${ELEMENT_VI[dayPrimaryEl]})`;
      elementRelationDetail = `Bản Mệnh hành ${ELEMENT_VI[menhEl]} sinh xuất cho hành ${ELEMENT_VI[dayPrimaryEl]} của ngày, thuận cho cống hiến sáng tạo nhưng dễ hao sức nếu làm quá tải.`;
      elementDoAdvice = 'Chia sẻ kiến thức, hỗ trợ hậu bối hoặc làm công việc thiên về sáng tạo, viết lách';
      elementAvoidAdvice = 'Không nên thức khuya làm việc liên tục mà quên nghỉ ngơi tái tạo sức lực';
    } else if (OVERCOMES[menhEl] === dayPrimaryEl) {
      elementScore = 0;
      elementRelationLabel = `Bản Mệnh Chế Khắc (${ELEMENT_VI[menhEl]} chế ${ELEMENT_VI[dayPrimaryEl]})`;
      elementRelationDetail = `Bản Mệnh hành ${ELEMENT_VI[menhEl]} làm chủ được khí hành ${ELEMENT_VI[dayPrimaryEl]} của ngày, có cơ hội xoay chuyển việc tài chính nhưng cần tốn công sức.`;
      elementDoAdvice = 'Tập trung kiểm soát ngân sách, rà soát tiến độ và chốt các hạng mục thực tế';
      elementAvoidAdvice = 'Tránh nóng vội muốn thu kết quả tức thời mà bỏ qua bước kiểm chứng';
    } else {
      elementScore = -2;
      elementRelationLabel = `Ngày Khắc Bản Mệnh (${ELEMENT_VI[dayPrimaryEl]} khắc ${ELEMENT_VI[menhEl]})`;
      elementRelationDetail = `Khí ngày (${dayNapAm.name}) khắc chế Bản Mệnh hành ${ELEMENT_VI[menhEl]}, ngoại cảnh dễ tạo áp lực nên ưu tiên sự điềm tĩnh và linh hoạt.`;
      elementDoAdvice = 'Ưu tiên xử lý việc theo quy trình an toàn, lắng nghe kỹ trước khi phản hồi';
      elementAvoidAdvice = 'Không nên đối đầu trực diện hoặc quyết định chi tiêu lớn khi tâm trạng đang căng thẳng';
    }
  } else {
    const isFavCan = subject.favorableElements.includes(dayPillar.canElement);
    const isFavChi = subject.favorableElements.includes(dayPillar.chiElement);
    const isUnfav =
      dayPillar.canElement === subject.unfavorableElement &&
      dayPillar.chiElement === subject.unfavorableElement;

    if (isFavCan && isFavChi) {
      elementScore = 2;
      elementRelationLabel = `Ngày Vượng Dụng Thần (${ELEMENT_VI[dayPillar.canElement]})`;
      elementRelationDetail = `Cả Can và Chi của ngày ${dayPillar.name} đều bồi đắp đúng hành Dụng/Hỷ Thần đang cần của lá số Bát Tự, khí cục rất cân bằng.`;
      elementDoAdvice = 'Triển khai việc trọng tâm, gặp gỡ đối tác hoặc xử lý quyết định cần sự nhạy bén';
      elementAvoidAdvice = 'Tránh phân tâm vào việc vụn vặt làm lỡ khung giờ làm việc hiệu quả nhất';
    } else if (isFavCan || isFavChi) {
      elementScore = 1;
      const hitEl = isFavCan ? dayPillar.canElement : dayPillar.chiElement;
      elementRelationLabel = `Ngày Trợ Hỷ Dụng (Hành ${ELEMENT_VI[hitEl]})`;
      elementRelationDetail = `Ngày ${dayPillar.name} mang khí hành ${ELEMENT_VI[hitEl]} giúp điều hòa lá số Bát Tự của Nhật Chủ hành ${ELEMENT_VI[subject.dayMasterElement]}.`;
      elementDoAdvice = 'Thúc đẩy từng bước các kế hoạch đang ấp ủ và duy trì kết nối công việc hài hòa';
      elementAvoidAdvice = 'Hạn chế ôm đồm việc ngoài phạm vi trách nhiệm chính trong buổi chiều muộn';
    } else if (isUnfav) {
      elementScore = -2;
      elementRelationLabel = `Ngày Vượng Hành Dư (${ELEMENT_VI[subject.unfavorableElement]})`;
      elementRelationDetail = `Khí hành ${ELEMENT_VI[subject.unfavorableElement]} trong ngày ${dayPillar.name} vốn đã dư trên Tứ Trụ nay thêm vượng, cần tiết chế cảm xúc và hành động chậm chắc.`;
      elementDoAdvice = 'Làm việc hậu trường, kiểm tra lại chi tiết hồ sơ và dành thời gian thư giãn cân bằng';
      elementAvoidAdvice = 'Kiêng bốc đồng tranh luận hoặc mạo hiểm tài chính theo tâm lý đám đông';
    } else {
      elementScore = 0;
      elementRelationLabel = `Khí Ngũ Hành Trung Hòa (Ngày ${ELEMENT_VI[dayPillar.canElement]})`;
      elementRelationDetail = `Ngũ Hành ngày ${dayPillar.name} tương tác ôn hòa với Nhật Chủ hành ${ELEMENT_VI[subject.dayMasterElement]}, thuận cho công việc thường nhật.`;
      elementDoAdvice = 'Duy trì tiến độ đều đặn, hoàn thành dứt điểm từng mục tiêu nhỏ trong ngày';
      elementAvoidAdvice = 'Tránh trì hoãn những việc hành chính hoặc lời hứa nhỏ với người thân, đồng nghiệp';
    }
  }

  const totalScore = truc.score + chiRelation.score + elementScore;
  let harmonyLevel: HarmonyLevel;
  let harmonyTitle: string;

  if (
    totalScore >= 2 &&
    truc.nature !== 'hung' &&
    chiRelation.type !== 'luc-xung'
  ) {
    harmonyLevel = 'rat-thuan';
    harmonyTitle = 'Ngày Rất Thuận Lợi Cho Bản Mệnh';
  } else if (
    totalScore <= -2 ||
    (truc.nature === 'hung' && chiRelation.score < 0)
  ) {
    harmonyLevel = 'can-than-trong';
    harmonyTitle = 'Ngày Cần Thận Trọng & Giữ Tâm Điềm Tĩnh';
  } else {
    harmonyLevel = 'binh-hoa';
    harmonyTitle = 'Ngày Bình Hòa & Ổn Định';
  }

  const harmonyRationale = `Ngày ${dayPillar.name} (${dayNapAm.name}) trực ${truc.name.replace('Trực ', '')}: ${chiRelation.summary} ${elementRelationDetail}`;

  // Tổng hợp 4 việc NÊN làm & 4 điều KIÊNG KỴ cụ thể
  const chiDoAdvice =
    chiRelation.score > 0
      ? 'Tận dụng hòa khí Tam Hợp / Nhị Hợp để trao đổi thẳng thắn, kết nối cộng sự và tháo gỡ việc chung'
      : chiRelation.score < 0
        ? 'Giữ khoảng cách lịch thiệp trong giao tiếp, xác nhận lại lịch hẹn và văn bản bằng chữ viết rõ ràng'
        : 'Chủ động sắp xếp thứ tự ưu tiên từ sớm để giữ nhịp ngày làm việc thong thả';

  const chiAvoidAdvice =
    chiRelation.type === 'luc-xung'
      ? 'Tránh tranh cãi tay đôi, hạn chế thay đổi lộ trình gấp hoặc lái xe vội vàng khi tâm trí xao nhãng'
      : chiRelation.score < 0
        ? 'Không nên suy diễn lời nói vô tình của người khác hay phản ứng nóng nảy trước góp ý trái chiều'
        : 'Tránh ôm việc về nhà quá muộn làm ảnh hưởng thời gian nghỉ ngơi bên người thân';

  const shouldDoList = [
    truc.shouldDo[0],
    truc.shouldDo[1],
    elementDoAdvice,
    chiDoAdvice,
  ];

  const shouldAvoidList = [
    truc.shouldAvoid[0],
    truc.shouldAvoid[1],
    elementAvoidAdvice,
    chiAvoidAdvice,
  ];

  const remedyEl = pickRemedyElement(dayPrimaryEl, subject);
  const remedyMeta = ELEMENT_REMEDY_META[remedyEl];
  const auspiciousHours = computeAuspiciousHoursForDay(
    dayPillar.chiIndex,
    subject.yearChiIndex
  );
  const topHours = auspiciousHours.filter((h) => h.isTopPick).slice(0, 3);
  const chosenHours = topHours.length > 0 ? topHours : auspiciousHours.slice(0, 3);
  const bestHoursText = chosenHours
    .map((h) => `Giờ ${h.chiName} (${h.range})`)
    .join(' · ');

  return {
    solarDate: targetDate,
    lunarDateFormatted: formatLunarDate(lunar),
    dayPillar,
    monthPillar: lunar.monthPillar,
    yearPillar: lunar.yearPillar,
    dayNapAmName: dayNapAm.name,
    dayNapAmElement: dayNapAm.element,
    truc,
    chiRelation,
    elementRelationLabel,
    elementRelationDetail,
    harmonyLevel,
    harmonyTitle,
    harmonyRationale,
    shouldDoList,
    shouldAvoidList,
    remedy: {
      elementName: `Hành ${ELEMENT_VI[remedyEl]}`,
      colors: remedyMeta.colors,
      direction: remedyMeta.direction,
      habit: remedyMeta.habit,
      bestHoursText,
    },
    auspiciousHours,
  };
}

/**
 * Lấy ngày Dương lịch hiện tại theo múi giờ Việt Nam (Asia/Ho_Chi_Minh).
 */
export function getVietnamTodaySolarDate(now: Date = new Date()): SolarDate {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);

    let year = now.getFullYear();
    let month = now.getMonth() + 1;
    let day = now.getDate();

    for (const p of parts) {
      if (p.type === 'year') year = Number.parseInt(p.value, 10);
      if (p.type === 'month') month = Number.parseInt(p.value, 10);
      if (p.type === 'day') day = Number.parseInt(p.value, 10);
    }

    const clampedYear = Math.min(2100, Math.max(1900, year));
    return { year: clampedYear, month, day };
  } catch {
    const clampedYear = Math.min(2100, Math.max(1900, now.getFullYear()));
    return {
      year: clampedYear,
      month: now.getMonth() + 1,
      day: now.getDate(),
    };
  }
}
