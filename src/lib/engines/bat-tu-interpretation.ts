import type { BatTuChart, NguHanh } from '@/lib/engines/types';
import { CAN_ELEMENTS } from '@/lib/engines/can-chi';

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

function findParentElement(target: NguHanh): NguHanh {
  return (Object.keys(GENERATES) as NguHanh[]).find(
    (k) => GENERATES[k] === target
  )!;
}

function findControllerElement(target: NguHanh): NguHanh {
  return (Object.keys(OVERCOMES) as NguHanh[]).find(
    (k) => OVERCOMES[k] === target
  )!;
}

const ELEMENT_VI: Record<NguHanh, string> = {
  kim: 'Kim',
  moc: 'Mộc',
  thuy: 'Thủy',
  hoa: 'Hỏa',
  tho: 'Thổ',
};

interface DayMasterProfile {
  stemName: string;
  imagery: string;
  corePersonality: string;
  strengths: string;
  cultivation: string;
}

const DAY_MASTER_PROFILES: readonly DayMasterProfile[] = [
  {
    stemName: 'Giáp Mộc',
    imagery: 'Cây đại thụ vươn thẳng lên bầu trời',
    corePersonality:
      'Người mang Nhật Chủ Giáp Mộc có khí chất ngay thẳng, nhân hậu, giàu lòng tự trọng và luôn hướng về sự phát triển vươn cao. Bạn thích đóng vai trò trụ cột che chở cho người thân và tập thể.',
    strengths:
      'Ý chí tiến thủ mạnh mẽ, chính trực đáng tin cậy, có tầm nhìn chiến lược và tinh thần gánh vác trách nhiệm.',
    cultivation:
      'Đôi khi hơi cứng cỏi khó uốn mình trước tình huống bất ngờ; học thêm sự mềm dẻo lắng nghe sẽ giúp tránh gãy đổ khi gió lớn.',
  },
  {
    stemName: 'Ất Mộc',
    imagery: 'Cỏ hoa, dây leo mềm mại nhưng bền bỉ',
    corePersonality:
      'Nhật Chủ Ất Mộc mang vẻ ngoài ôn nhu, lịch thiệp, tinh tế trong giao tiếp nhưng bên trong lại có sức sống dẻo dai đáng kinh ngạc. Bạn giỏi xoay xở thích nghi với mọi biến động môi trường.',
    strengths:
      'Khéo léo ngoại giao, giàu cảm thụ thẩm mỹ, biết lấy nhu thắng cương và kiên trì bám rễ thực hiện mục tiêu.',
    cultivation:
      'Dễ bị dao động tâm lý hoặc cả nể ý kiến xung quanh; cần rèn tính quyết đoán khi đứng trước bước ngoặt riêng.',
  },
  {
    stemName: 'Bính Hỏa',
    imagery: 'Ánh mặt trời rực rỡ tỏa nắng khắp muôn nơi',
    corePersonality:
      'Nhật Chủ Bính Hỏa hào sảng, nhiệt thành, quang minh chính đại và truyền năng lượng tích cực cho mọi người. Bạn không thích sự mập mờ giấu giếm, làm gì cũng rõ ràng dứt khoát.',
    strengths:
      'Sức lan tỏa lớn, lạc quan, rộng lượng, phản ứng nhanh nhạy và giỏi truyền cảm hứng dẫn dắt đội nhóm.',
    cultivation:
      'Dễ nóng vội hoặc cả thèm chóng chán khi việc kéo dài; cần rèn sự kiên nhẫn chăm chút chi tiết đến chặng cuối.',
  },
  {
    stemName: 'Đinh Hỏa',
    imagery: 'Ánh lửa nến, ngọn đèn soi ấm trong đêm',
    corePersonality:
      'Nhật Chủ Đinh Hỏa trầm tĩnh bên ngoài nhưng ấm áp sâu sắc bên trong. Bạn có khả năng quan sát tinh tường, trọng lễ nghĩa và thường soi sáng, gỡ rối đúng chỗ người khác đang bế tắc.',
    strengths:
      'Tư duy tập trung sâu, giàu lòng trắc ẩn, cẩn trọng chu đáo và có trực giác nhạy bén về con người.',
    cultivation:
      'Hay âm thầm ôm nỗi lo trong lòng dẫn tới hao tâm tổn sức; hãy chủ động chia sẻ và giải tỏa áp lực định kỳ.',
  },
  {
    stemName: 'Mậu Thổ',
    imagery: 'Núi lớn, tường thành vững chãi định phương',
    corePersonality:
      'Nhật Chủ Mậu Thổ điềm tĩnh, đĩnh đạc, coi trọng chữ Tín như sinh mệnh. Bạn mang lại cảm giác an tâm vững chắc cho cộng sự và không dễ bị cuốn theo trào lưu nhất thời.',
    strengths:
      'Bao dung độ lượng, kiên định bền gan, giữ lời hứa và giỏi quản trị nền tảng dài hạn.',
    cultivation:
      'Nhịp thay đổi đôi khi hơi chậm trước xu hướng mới; chủ động cởi mở thử nghiệm cải tiến sẽ giúp bứt phá nhanh hơn.',
  },
  {
    stemName: 'Kỷ Thổ',
    imagery: 'Đất ruộng vườn màu mỡ ươm dưỡng mầm xanh',
    corePersonality:
      'Nhật Chủ Kỷ Thổ khiêm nhường, chu toàn, giỏi vun vén tổ chức và nuôi dưỡng tài năng của người khác. Bạn làm việc tỉ mỉ, thực tế và có khả năng dung hòa nhiều cá tính khác nhau.',
    strengths:
      'Tháo vát, đa năng, cẩn thận từng chi tiết nhỏ và có khả năng tích lũy bền bỉ từ gốc rễ.',
    cultivation:
      'Dễ lo nghĩ vụn vặt hoặc ôm việc của người khác vào mình; cần học cách phân quyền và đặt ranh giới nghỉ ngơi.',
  },
  {
    stemName: 'Canh Kim',
    imagery: 'Thanh kiếm rèn lửa, kim loại nguyên khối sắc bén',
    corePersonality:
      'Nhật Chủ Canh Kim cương quyết, trọng nghĩa khí, phân minh đúng sai và không ngại va chạm thử thách khó. Càng trải qua môi trường áp lực rèn giũa, tài năng của bạn càng sắc sảo.',
    strengths:
      'Hành động dứt khoát, bản lĩnh thực thi mạnh, công bằng sòng phẳng và dám đi tiên phong cải cách.',
    cultivation:
      'Lời nói thẳng quá dễ làm tổn thương người nhạy cảm; tiết chế sự gay gắt sẽ thu phục được nhân tâm bền lâu.',
  },
  {
    stemName: 'Tân Kim',
    imagery: 'Châu ngọc, kim hoàn đã qua chế tác tinh xảo',
    corePersonality:
      'Nhật Chủ Tân Kim thanh lịch, nhạy cảm, có tiêu chuẩn chất lượng và thẩm mỹ rất cao. Bề ngoài bạn nho nhã mềm mỏng nhưng bên trong lại có lòng tự tôn và nguyên tắc sắc nét.',
    strengths:
      'Tư duy tinh tế, cầu toàn chất lượng, khéo léo trong chuyên môn cao và có sức hút riêng biệt.',
    cultivation:
      'Dễ để tâm lâu những lời phê bình hoặc tự gây áp lực hoàn hảo; học cách buông bỏ tiểu tiết sẽ thanh thản hơn.',
  },
  {
    stemName: 'Nhâm Thủy',
    imagery: 'Sông lớn biển rộng cuồn cuộn hướng về đại dương',
    corePersonality:
      'Nhật Chủ Nhâm Thủy thông tuệ, phóng khoáng, tư duy linh hoạt đa chiều và giàu khát vọng tự do. Bạn nắm bắt bức tranh toàn cảnh rất nhanh và giỏi kết nối các nguồn lực lớn.',
    strengths:
      'Trí tuệ nhạy bén, tầm nhìn khoáng đạt, ứng biến xuất sắc trước khủng hoảng và dám nghĩ lớn.',
    cultivation:
      'Khi thiếu mục tiêu neo giữ dễ bị dàn trải nhiều hướng; cần thiết lập kỷ luật đê điều để hội tụ sức mạnh.',
  },
  {
    stemName: 'Quý Thủy',
    imagery: 'Mưa xuân, sương sớm âm thầm thấm nhuần vạn vật',
    corePersonality:
      'Nhật Chủ Quý Thủy dịu dàng, kín đáo, giàu trí tưởng tượng và khả năng thấu cảm chiều sâu. Bạn không ồn ào phô trương nhưng có sức thuyết phục bền bỉ như mưa dầm thấm lâu.',
    strengths:
      'Suy nghĩ thấu đáo, mưu lược tinh vi, biết lắng nghe và giỏi công việc nghiên cứu, tham mưu hậu trường.',
    cultivation:
      'Đôi lúc đa sầu đa cảm hoặc ngại xuất đầu lộ diện; hãy tự tin bước ra khẳng định thành quả xứng đáng của mình.',
  },
];

/** Bản khí (Tàng Can chính) của 12 Địa Chi (0=Tý .. 11=Hợi) */
const MAIN_HIDDEN_STEM_BY_CHI: readonly number[] = [
  9, // Tý -> Quý Thủy
  5, // Sửu -> Kỷ Thổ
  0, // Dần -> Giáp Mộc
  1, // Mão -> Ất Mộc
  4, // Thìn -> Mậu Thổ
  2, // Tỵ -> Bính Hỏa
  3, // Ngọ -> Đinh Hỏa
  5, // Mùi -> Kỷ Thổ
  6, // Thân -> Canh Kim
  7, // Dậu -> Tân Kim
  4, // Tuất -> Mậu Thổ
  8, // Hợi -> Nhâm Thủy
];

export type ThapThanId =
  | 'ty-kien'
  | 'kiep-tai'
  | 'thuc-than'
  | 'thuong-quan'
  | 'chinh-tai'
  | 'thien-tai'
  | 'chinh-quan'
  | 'that-sat'
  | 'chinh-an'
  | 'thien-an';

interface ThapThanMeta {
  id: ThapThanId;
  name: string;
  group: string;
  summary: string;
}

const THAP_THAN_META: Record<ThapThanId, ThapThanMeta> = {
  'ty-kien': {
    id: 'ty-kien',
    name: 'Tỷ Kiên',
    group: 'Nhóm Tự Chủ & Đồng Hành',
    summary:
      'Thể hiện tinh thần độc lập, tự lực cánh sinh, kiên định lập trường cá nhân. Trong công việc hợp làm chuyên gia tự chủ hoặc hợp tác sòng phẳng ngang hàng.',
  },
  'kiep-tai': {
    id: 'kiep-tai',
    name: 'Kiếp Tài',
    group: 'Nhóm Hành Động & Giao Tế',
    summary:
      'Nhanh nhạy giao thiệp, dám mạo hiểm nắm bắt thời cơ và có sức lôi cuốn tập thể; cần quản lý chặt ngân sách chung để tránh hao tán tài chính vì cả nể.',
  },
  'thuc-than': {
    id: 'thuc-than',
    name: 'Thực Thần',
    group: 'Nhóm Tài Hoa & Phúc Lộc',
    summary:
      'Tư duy ôn hòa sâu sắc, giàu năng khiếu chuyên môn, thẩm mỹ ẩm thực – văn hóa và biết tận hưởng cuộc sống thanh nhã; tạo ra giá trị bền vững bằng chất xám.',
  },
  'thuong-quan': {
    id: 'thuong-quan',
    name: 'Thương Quan',
    group: 'Nhóm Sáng Tạo & Phá Cách',
    summary:
      'Trí tuệ sắc bén, khẩu tài xuất chúng, luôn muốn cải tiến vượt khỏi khuôn mẫu cũ. Rất hợp sáng tạo nghệ thuật, kỹ thuật cao, diễn thuyết; cần giữ sự khiêm cung với cấp trên.',
  },
  'chinh-tai': {
    id: 'chinh-tai',
    name: 'Chính Tài',
    group: 'Nhóm Quản Trị & Tích Lũy',
    summary:
      'Thực tế, cần mẫn, trọng chữ tín và có kỷ luật tài chính vững vàng. Thành công đến từ công việc chính thống, tích tiểu thành đại và vun vén gia đình chu toàn.',
  },
  'thien-tai': {
    id: 'thien-tai',
    name: 'Thiên Tài',
    group: 'Nhóm Thương Trường & Cơ Hội',
    summary:
      'Nhạy bén với dòng tiền lưu động, hào phóng giao thiệp rộng và giỏi nhìn ra cơ hội kinh doanh, đầu tư ngoài luồng thu nhập cố định.',
  },
  'chinh-quan': {
    id: 'chinh-quan',
    name: 'Chính Quan',
    group: 'Nhóm Kỷ Cương & Danh Vị',
    summary:
      'Trọng pháp luật, lễ nghĩa, có tinh thần trách nhiệm cao và năng lực quản trị tổ chức chuẩn mực; dễ tạo dựng uy tín bền vững trong môi trường chuyên nghiệp.',
  },
  'that-sat': {
    id: 'that-sat',
    name: 'Thất Sát (Thiên Quan)',
    group: 'Nhóm Quyền Biến & Đột Phá',
    summary:
      'Quả cảm, phản ứng quyết đoán dưới áp lực cao, dám nhận nhiệm vụ gai góc. Khi được Ấn hoặc Thực chế hóa sẽ trở thành bản lĩnh lãnh đạo thực chiến xuất sắc.',
  },
  'chinh-an': {
    id: 'chinh-an',
    name: 'Chính Ấn',
    group: 'Nhóm Học Thuật & Quý Nhân',
    summary:
      'Nhân từ, hiếu học, coi trọng đạo đức truyền thống và có duyên được thầy tốt, bậc bề trên che chở; rất hợp nghiên cứu, giáo dục, văn hóa và cố vấn.',
  },
  'thien-an': {
    id: 'thien-an',
    name: 'Thiên Ấn (Kiêu Thần)',
    group: 'Nhóm Trực Giác & Chuyên Sâu',
    summary:
      'Trực giác sắc lạnh, tư duy độc đáo phi truyền thống, có duyên sâu với triết học, huyền học, y thuật, công nghệ chuyên biệt hoặc sáng tạo chiều sâu.',
  },
};

export function resolveThapThan(
  dayMasterCanIndex: number,
  targetCanIndex: number
): ThapThanId {
  const dmEl = CAN_ELEMENTS[dayMasterCanIndex];
  const tgEl = CAN_ELEMENTS[targetCanIndex];
  const samePolarity = dayMasterCanIndex % 2 === targetCanIndex % 2;

  if (dmEl === tgEl) {
    return samePolarity ? 'ty-kien' : 'kiep-tai';
  }
  if (GENERATES[dmEl] === tgEl) {
    return samePolarity ? 'thuc-than' : 'thuong-quan';
  }
  if (OVERCOMES[dmEl] === tgEl) {
    return samePolarity ? 'thien-tai' : 'chinh-tai';
  }
  if (OVERCOMES[tgEl] === dmEl) {
    return samePolarity ? 'that-sat' : 'chinh-quan';
  }
  return samePolarity ? 'thien-an' : 'chinh-an';
}

const ELEMENT_PRACTICAL_APPLICATION: Record<
  NguHanh,
  {
    careers: string;
    colors: string;
    directions: string;
    habits: string;
  }
> = {
  kim: {
    careers:
      'Tài chính – ngân hàng, kiểm toán, cơ khí chế tạo, kim hoàn, pháp chế, quản trị vận hành chuẩn hóa hoặc công nghệ phần cứng.',
    colors: 'Trắng ngà, bạc, ghi sáng, vàng đồng thanh nhã.',
    directions: 'Hướng Tây và Tây Bắc.',
    habits:
      'Rèn thói quen tối giản hóa không gian sống, chốt quyết định theo tiêu chí định lượng rõ ràng và tập hít thở sâu buổi sáng để dưỡng phổi.',
  },
  moc: {
    careers:
      'Giáo dục – đào tạo, y dược đông y, xuất bản, thiết kế nội thất – kiến trúc xanh, nông lâm nghiệp bền vững, nhân sự và văn hóa.',
    colors: 'Xanh lá trầm, xanh ngọc bích, màu gỗ tự nhiên.',
    directions: 'Hướng Đông và Đông Nam.',
    habits:
      'Dậy sớm đón sinh khí bình minh, đặt cây xanh ở góc làm việc, duy trì đọc sách dài hạn và nuôi dưỡng lòng bao dung mềm dẻo.',
  },
  thuy: {
    careers:
      'Thương mại quốc tế, logistics vận tải, phân tích dữ liệu – phần mềm, ngoại giao, du lịch, truyền thông số và tư vấn chiến lược.',
    colors: 'Xanh chàm, xanh dương sẫm, đen mực.',
    directions: 'Hướng Bắc.',
    habits:
      'Uống đủ nước ấm trong ngày, rèn tư duy linh hoạt đa phương án, dành khoảng lặng ghi chép suy ngẫm trước khi ngủ.',
  },
  hoa: {
    careers:
      'Công nghệ AI – điện tử, năng lượng, truyền thông – marketing, nghệ thuật biểu diễn, ẩm thực, tâm lý và dẫn dắt cộng đồng.',
    colors: 'Đỏ chu sa trầm, cam đất ấm, hồng gạch, tím mận.',
    directions: 'Hướng Nam.',
    habits:
      'Làm việc nơi thông thoáng nhiều ánh sáng tự nhiên, vận động thể thao ra mồ hôi đều đặn và chủ động kết nối chia sẻ nhiệt huyết.',
  },
  tho: {
    careers:
      'Bất động sản, xây dựng hạ tầng, quản lý dự án, hành chính công, nông sản thực phẩm, lưu trữ bảo tàng và cố vấn an toàn.',
    colors: 'Vàng đất, nâu gốm, màu be giấy dó.',
    directions: 'Hướng Đông Bắc, Tây Nam và trung tâm.',
    habits:
      'Giữ kỷ luật ăn ngủ đúng khung giờ cố định, thực hành đi bộ chậm tiếp đất và kiên trì hoàn thành dứt điểm từng mục tiêu dài hạn.',
  },
};

export interface ElementBalanceItem {
  element: NguHanh;
  label: string;
  count: number;
  status: 'du' | 'can-bang' | 'thieu' | 'khuyet';
  statusLabel: string;
  advice: string;
}

export interface ProminentThapThanItem {
  id: ThapThanId;
  name: string;
  group: string;
  count: number;
  positions: string[];
  summary: string;
}

export interface BatTuDeepInterpretation {
  dayMaster: DayMasterProfile & { element: NguHanh; elementLabel: string };
  strength: {
    level: 'vuong' | 'trung-hoa' | 'nhuoc';
    title: string;
    explanation: string;
  };
  elementBreakdown: ElementBalanceItem[];
  excessElements: NguHanh[];
  lackingElements: NguHanh[];
  dungThan: {
    primary: NguHanh;
    secondary: NguHanh;
    unfavorable: NguHanh;
    primaryLabel: string;
    secondaryLabel: string;
    unfavorableLabel: string;
    rationale: string;
    climateNote: string | null;
    application: {
      careers: string;
      colors: string;
      directions: string;
      habits: string;
    };
  };
  prominentThapThan: ProminentThapThanItem[];
}

/**
 * Luận giải chuyên sâu Lá Số Bát Tự Tứ Trụ (Nhật Chủ, Vượng/Suy, Dụng/Hỷ Thần & Thập Thần).
 */
export function interpretBatTuChart(chart: BatTuChart): BatTuDeepInterpretation {
  const dmCanIdx = chart.dayPillar.canIndex;
  const dmEl = chart.dayPillar.canElement;
  const dmProfile = DAY_MASTER_PROFILES[dmCanIdx];
  const parentEl = findParentElement(dmEl);       // Ấn tinh (sinh Nhật Chủ)
  const childEl = GENERATES[dmEl];                // Thực Thương (Nhật Chủ sinh)
  const wealthEl = OVERCOMES[dmEl];               // Tài tinh (Nhật Chủ khắc)
  const officerEl = findControllerElement(dmEl);  // Quan Sát (khắc Nhật Chủ)

  // 1. Tính điểm Vượng / Suy của Nhật Chủ dựa trên Lệnh Tháng + Tương quan 5 hành
  const monthChiEl = chart.monthPillar.chiElement;
  let seasonScore = 0;
  let seasonDesc = '';
  if (monthChiEl === dmEl) {
    seasonScore = 3;
    seasonDesc = `sinh đúng tháng ${chart.monthPillar.chi} đồng hành ${ELEMENT_VI[dmEl]} (Đắc lệnh vượng khí)`;
  } else if (monthChiEl === parentEl) {
    seasonScore = 2.5;
    seasonDesc = `sinh tháng ${chart.monthPillar.chi} hành ${ELEMENT_VI[parentEl]} tương sinh cho Nhật Chủ (Đắc lệnh tướng khí)`;
  } else if (monthChiEl === childEl) {
    seasonScore = -1;
    seasonDesc = `sinh tháng ${chart.monthPillar.chi} hành ${ELEMENT_VI[childEl]} làm Nhật Chủ tiết khí nhẹ`;
  } else if (monthChiEl === wealthEl) {
    seasonScore = -1.5;
    seasonDesc = `sinh tháng ${chart.monthPillar.chi} hành ${ELEMENT_VI[wealthEl]} hao sức Nhật Chủ`;
  } else {
    seasonScore = -2;
    seasonDesc = `sinh tháng ${chart.monthPillar.chi} hành ${ELEMENT_VI[officerEl]} khắc chế Nhật Chủ (Thất lệnh)`;
  }

  // Điểm trợ lực trên các chữ còn lại (trừ 1 chữ của chính Can Ngày)
  const selfAndParentCount =
    chart.elementCount[dmEl] - 1 + chart.elementCount[parentEl];
  const drainCount =
    chart.elementCount[childEl] +
    chart.elementCount[wealthEl] +
    chart.elementCount[officerEl];

  const netStrength = seasonScore + (selfAndParentCount - drainCount) * 0.85;

  let strengthLevel: 'vuong' | 'trung-hoa' | 'nhuoc';
  let strengthTitle: string;
  let strengthExplanation: string;

  if (netStrength >= 1.4) {
    strengthLevel = 'vuong';
    strengthTitle = `Nhật Chủ ${dmProfile.stemName} Thân Vượng (Nội lực dồi dào)`;
    strengthExplanation = `Nhật Chủ ${dmProfile.stemName} ${seasonDesc}, lại có ${selfAndParentCount} chữ đồng đảng và Ấn tinh nâng đỡ nên nội lực rất sung mãn. Lá số cần các hành xì hơi bớt khí dư (Thực Thương, Tài tinh hoặc Quan Sát) để chuyển hóa năng lượng thành sự nghiệp thực tế.`;
  } else if (netStrength <= -1.1) {
    strengthLevel = 'nhuoc';
    strengthTitle = `Nhật Chủ ${dmProfile.stemName} Thân Nhược (Cần bồi đắp gốc rễ)`;
    strengthExplanation = `Nhật Chủ ${dmProfile.stemName} ${seasonDesc}, trong khi các hành tiêu hao (${ELEMENT_VI[childEl]}, ${ELEMENT_VI[wealthEl]}, ${ELEMENT_VI[officerEl]}) chiếm ưu thế (${drainCount} chữ). Bạn phát huy tốt nhất khi được bồi trợ thêm hành Ấn (${ELEMENT_VI[parentEl]}) và hành Tỷ Kiếp (${ELEMENT_VI[dmEl]}) từ tri thức, đồng đội và môi trường phù hợp.`;
  } else {
    strengthLevel = 'trung-hoa';
    strengthTitle = `Nhật Chủ ${dmProfile.stemName} Trung Hòa (Khí cục cân đối)`;
    strengthExplanation = `Nhật Chủ ${dmProfile.stemName} ${seasonDesc}, lực sinh phù và lực tiết chế trên Tứ Trụ giữ thế cân bằng hài hòa. Đây là nền tảng thuận lợi giúp bạn dễ tự điều chỉnh tâm thế trước biến động mà ít rơi vào thái cực quá khích.`;
  }

  // 2. Phân tích từng hành Dư / Cân bằng / Thiếu / Khuyết
  const totalChars = chart.hourPillar ? 8 : 6;
  const highThreshold = chart.hourPillar ? 3 : 3;
  const ORDER: readonly NguHanh[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];

  const excessElements: NguHanh[] = [];
  const lackingElements: NguHanh[] = [];

  const elementBreakdown: ElementBalanceItem[] = ORDER.map((el) => {
    const c = chart.elementCount[el];
    if (c === 0) {
      lackingElements.push(el);
      return {
        element: el,
        label: `Hành ${ELEMENT_VI[el]}`,
        count: 0,
        status: 'khuyet',
        statusLabel: 'Khuyết trên Tứ Trụ (Cần bổ sung)',
        advice: `Chưa xuất hiện trực tiếp trên ${totalChars} chữ Can Chi; nên chủ động bù đắp qua thói quen, màu sắc và môi trường hành ${ELEMENT_VI[el]}.`,
      };
    }
    if (c >= highThreshold) {
      excessElements.push(el);
      return {
        element: el,
        label: `Hành ${ELEMENT_VI[el]}`,
        count: c,
        status: 'du',
        statusLabel: 'Đang vượng / dư (Cần tiết chế)',
        advice: `Chiếm ${c}/${totalChars} chữ — khí lực mạnh nổi trội; nên hướng năng lượng sang hành ${ELEMENT_VI[GENERATES[el]]} để lưu thông mềm mại, tránh cực đoan.`,
      };
    }
    if (c === 1 && totalChars === 8) {
      lackingElements.push(el);
      return {
        element: el,
        label: `Hành ${ELEMENT_VI[el]}`,
        count: c,
        status: 'thieu',
        statusLabel: 'Hơi mỏng (Nên bồi dưỡng thêm)',
        advice: `Có 1/${totalChars} chữ làm mầm gốc; bồi đắp nhẹ nhàng trong sinh hoạt sẽ giúp vòng tuần hoàn Ngũ Hành tròn đầy hơn.`,
      };
    }
    return {
      element: el,
      label: `Hành ${ELEMENT_VI[el]}`,
      count: c,
      status: 'can-bang',
      statusLabel: 'Vừa vặn cân đối',
      advice: `Hiện diện ${c}/${totalChars} chữ — giữ nhịp ổn định, đóng vai trò luân chuyển hài hòa trong tổng thể lá số.`,
    };
  });

  // 3. Xác định Dụng Thần, Hỷ Thần & Kỵ Thần (kết hợp Phù Ức & Điều Hậu mùa sinh)
  let primaryDungThan: NguHanh;
  let secondaryHyThan: NguHanh;
  let unfavorableKyThan: NguHanh;
  let rationale = '';

  if (strengthLevel === 'vuong') {
    // Thân vượng: ưu tiên Thực Thương tiết tú + Tài tinh, hoặc Quan Sát nếu Tỷ Kiếp quá nhiều
    if (chart.elementCount[dmEl] >= 3) {
      primaryDungThan = officerEl;
      secondaryHyThan = wealthEl;
    } else {
      primaryDungThan = childEl;
      secondaryHyThan = wealthEl;
    }
    unfavorableKyThan =
      chart.elementCount[parentEl] > chart.elementCount[dmEl] ? parentEl : dmEl;
    rationale = `Vì Nhật Chủ ${dmProfile.stemName} đang vượng khí, phép Phù Ức chọn hành ${ELEMENT_VI[primaryDungThan]} làm Dụng Thần và hành ${ELEMENT_VI[secondaryHyThan]} làm Hỷ Thần để khơi dòng tài năng và chuyển hóa nội lực thành thành quả thực tế, đồng thời tiết chế bớt hành ${ELEMENT_VI[unfavorableKyThan]}.`;
  } else if (strengthLevel === 'nhuoc') {
    // Thân nhược: ưu tiên Ấn tinh sinh thân + Tỷ Kiếp trợ thân
    primaryDungThan = parentEl;
    secondaryHyThan = dmEl;
    unfavorableKyThan =
      chart.elementCount[officerEl] >= chart.elementCount[wealthEl]
        ? officerEl
        : wealthEl;
    rationale = `Vì Nhật Chủ ${dmProfile.stemName} cần thêm điểm tựa, phép Phù Ức lấy hành ${ELEMENT_VI[primaryDungThan]} (Ấn tinh sinh thân) làm Dụng Thần và hành ${ELEMENT_VI[secondaryHyThan]} (đồng hành trợ lực) làm Hỷ Thần để bồi đắp nền tảng bền vững, giảm áp lực từ hành ${ELEMENT_VI[unfavorableKyThan]}.`;
  } else {
    // Trung hòa: ưu tiên hành đang khuyết/mỏng nhất để thông quan tròn ngũ hành
    const weakest = [...ORDER].sort(
      (a, b) => chart.elementCount[a] - chart.elementCount[b]
    )[0];
    const strongest = [...ORDER].sort(
      (a, b) => chart.elementCount[b] - chart.elementCount[a]
    )[0];
    primaryDungThan = weakest;
    secondaryHyThan = findParentElement(weakest);
    unfavorableKyThan = strongest;
    rationale = `Do Nhật Chủ ${dmProfile.stemName} đã đạt độ cân bằng tự nhiên, lá số ưu tiên bổ khuyết hành ${ELEMENT_VI[primaryDungThan]} (đang ít nhất trên Tứ Trụ) cùng hành ${ELEMENT_VI[secondaryHyThan]} để vòng Tương Sinh năm hành luân chuyển viên mãn.`;
  }

  // Ghi chú Điều Hậu cho tháng mùa Đông lạnh (Hợi 11, Tý 0, Sửu 1) hoặc mùa Hè nóng (Tỵ 5, Ngọ 6, Mùi 7)
  const mChi = chart.monthPillar.chiIndex;
  let climateNote: string | null = null;
  if ([11, 0, 1].includes(mChi)) {
    climateNote =
      'Điều hậu theo mùa: Bạn sinh vào tiết trời mùa Đông hàn lạnh, trong đời sống thực tế nên kết hợp thêm hơi ấm của hành Hỏa (ánh sáng ấm, vận động thể chất, không gian hướng Nam) để khí cục thêm sinh động.';
  } else if ([5, 6, 7].includes(mChi)) {
    climateNote =
      'Điều hậu theo mùa: Bạn sinh vào tiết trời mùa Hạ hỏa vượng khô nóng, nên bổ trợ thêm sự mát mẻ mềm mại của hành Thủy (không gian thoáng mát, giữ tâm tĩnh lặng, tránh nóng nảy) để hạ nhiệt khí cục.';
  }

  const primaryApp = ELEMENT_PRACTICAL_APPLICATION[primaryDungThan];
  const secondaryApp = ELEMENT_PRACTICAL_APPLICATION[secondaryHyThan];

  // 4. Thống kê Thập Thần nổi bật trên Can Lộ & Bản Khí Địa Chi
  const hits = new Map<
    ThapThanId,
    { count: number; positions: string[] }
  >();

  const recordStem = (targetCanIdx: number, positionLabel: string) => {
    const tt = resolveThapThan(dmCanIdx, targetCanIdx);
    const prev = hits.get(tt) ?? { count: 0, positions: [] };
    prev.count += 1;
    prev.positions.push(positionLabel);
    hits.set(tt, prev);
  };

  recordStem(chart.yearPillar.canIndex, `Can Năm (${chart.yearPillar.can})`);
  recordStem(
    MAIN_HIDDEN_STEM_BY_CHI[chart.yearPillar.chiIndex],
    `Chi Năm (${chart.yearPillar.chi})`
  );
  recordStem(chart.monthPillar.canIndex, `Can Tháng (${chart.monthPillar.can})`);
  recordStem(
    MAIN_HIDDEN_STEM_BY_CHI[chart.monthPillar.chiIndex],
    `Chi Tháng (${chart.monthPillar.chi})`
  );
  recordStem(
    MAIN_HIDDEN_STEM_BY_CHI[chart.dayPillar.chiIndex],
    `Chi Ngày (${chart.dayPillar.chi})`
  );
  if (chart.hourPillar) {
    recordStem(chart.hourPillar.canIndex, `Can Giờ (${chart.hourPillar.can})`);
    recordStem(
      MAIN_HIDDEN_STEM_BY_CHI[chart.hourPillar.chiIndex],
      `Chi Giờ (${chart.hourPillar.chi})`
    );
  }

  const prominentThapThan: ProminentThapThanItem[] = Array.from(hits.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 4)
    .map(([id, data]) => {
      const meta = THAP_THAN_META[id];
      return {
        id,
        name: meta.name,
        group: meta.group,
        count: data.count,
        positions: data.positions,
        summary: meta.summary,
      };
    });

  return {
    dayMaster: {
      ...dmProfile,
      element: dmEl,
      elementLabel: `Hành ${ELEMENT_VI[dmEl]}`,
    },
    strength: {
      level: strengthLevel,
      title: strengthTitle,
      explanation: strengthExplanation,
    },
    elementBreakdown,
    excessElements,
    lackingElements,
    dungThan: {
      primary: primaryDungThan,
      secondary: secondaryHyThan,
      unfavorable: unfavorableKyThan,
      primaryLabel: `Hành ${ELEMENT_VI[primaryDungThan]}`,
      secondaryLabel: `Hành ${ELEMENT_VI[secondaryHyThan]}`,
      unfavorableLabel: `Hành ${ELEMENT_VI[unfavorableKyThan]}`,
      rationale,
      climateNote,
      application: {
        careers: primaryApp.careers,
        colors: `Chủ đạo: ${primaryApp.colors} Phối bổ trợ (${ELEMENT_VI[secondaryHyThan]}): ${secondaryApp.colors}`,
        directions: `Ưu tiên ${primaryApp.directions} (kết hợp ${secondaryApp.directions})`,
        habits: primaryApp.habits,
      },
    },
    prominentThapThan,
  };
}
