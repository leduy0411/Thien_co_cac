import type {
  NguHanh,
  TuViChart,
  TuViPalace,
  TuViStarPlacement,
} from '@/lib/engines/types';
import { getNapAmFromCanChi } from '@/lib/engines/can-chi';

function posMod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

const GENERATES: Record<NguHanh, NguHanh> = {
  kim: 'thuy',
  thuy: 'moc',
  moc: 'hoa',
  hoa: 'tho',
  tho: 'kim',
};

const ELEMENT_VI: Record<NguHanh, string> = {
  kim: 'Kim',
  moc: 'Mộc',
  thuy: 'Thủy',
  hoa: 'Hỏa',
  tho: 'Thổ',
};

const CUC_NUMBER_TO_ELEMENT: Record<2 | 3 | 4 | 5 | 6, NguHanh> = {
  2: 'thuy',
  3: 'moc',
  4: 'kim',
  5: 'tho',
  6: 'hoa',
};

const NAP_AM_IMAGERY: Record<string, string> = {
  'Hải Trung Kim': 'vàng ẩn dưới biển sâu — nội tâm thâm trầm, kín đáo nhưng ẩn chứa nội lực và giá trị quý báu khi gặp đúng cơ duyên khai mở',
  'Lư Trung Hỏa': 'lửa luyện trong lò — nhiệt huyết bền bỉ, càng rèn giũa trong kỷ luật càng tỏa sáng rực rỡ và ấm áp',
  'Đại Lâm Mộc': 'gỗ rừng già đại ngàn — khí chất bao dung, vững chãi, ưa che chở người khác và có tầm nhìn dài hạn',
  'Lộ Bàng Thổ': 'đất ven đường lớn — thực tế, gần gũi, dễ thích nghi với nhiều tầng lớp xã hội và bền bỉ gánh vác công việc',
  'Kiếm Phong Kim': 'vàng mũi kiếm — sắc sảo, quyết đoán, trọng công bằng lẽ phải và trưởng thành vượt bậc qua thử thách',
  'Sơn Đầu Hỏa': 'lửa trên đỉnh núi — quang minh lỗi lạc, giàu khát vọng vươn cao nhưng cần giữ nền tảng ổn định bên dưới',
  'Giản Hạ Thủy': 'dòng nước khe suối — tinh tế, linh hoạt, bề ngoài điềm đạm nhưng tư duy sâu sắc và giàu trực giác',
  'Thành Đầu Thổ': 'đất tường thành — nguyên tắc, đáng tin cậy, giỏi bảo vệ thành quả và giữ chữ tín làm gốc',
  'Bạch Lạp Kim': 'vàng đang tôi trong sáp — tinh khiết, cầu toàn, giai đoạn đầu chịu khó trau dồi thì hậu vận càng tinh anh',
  'Dương Liễu Mộc': 'gỗ cây dương liễu — mềm mại, khéo léo ứng biến, bề ngoài nhu hòa nhưng sức sống dẻo dai trước gió bão',
  'Tuyền Trung Thủy': 'nước suối mát đầu nguồn — trong trẻo, giàu trí huệ, nguồn ý tưởng dồi dào và thích giúp người bằng sự chân thành',
  'Ốc Thượng Thổ': 'ngói lợp mái nhà — chu đáo, có ý thức che chở gia đình và ưa cuộc sống trật tự, nề nếp',
  'Tích Lịch Hỏa': 'lửa sấm sét — phản ứng nhạy bén, dám nghĩ dám làm, bùng nổ mạnh mẽ ở những thời khắc quyết định',
  'Tùng Bách Mộc': 'cây tùng cây bách — khí phách kiên cường, ngay thẳng, càng gặp sương gió nghịch cảnh càng đứng vững',
  'Trường Lưu Thủy': 'dòng sông lớn chảy dài — chí hướng rộng mở, kiên trì không ngừng nghỉ và giỏi kết nối nguồn lực đường dài',
  'Sa Trung Kim': 'vàng lẫn trong cát — khiêm nhường, thực chất, không thích phô trương hào nhoáng mà khẳng định mình bằng năng lực thật',
  'Sơn Hạ Hỏa': 'lửa ấm chân núi — gần gũi, giàu lòng trắc ẩn, biết tỏa sáng đúng lúc đúng chỗ mà không lấn át người xung quanh',
  'Bình Địa Mộc': 'cây xanh đồng bằng — ôn hòa, dễ gần, phát triển thuận lợi trong môi trường hợp tác văn minh và ổn định',
  'Bích Thượng Thổ': 'đất vách tường nhà — cẩn trọng, tỉ mỉ, giỏi quy hoạch tổ chức và là điểm tựa vững chắc cho tập thể',
  'Kim Bạch Kim': 'vàng ròng nguyên khối — chuẩn mực, rõ ràng minh bạch, có gu thẩm mỹ và bản lĩnh tự chủ cao',
  'Phú Đăng Hỏa': 'ánh lửa đèn lồng đêm — trí tuệ soi đường âm thầm, sâu sắc về học thuật và mang lại hơi ấm cho người thân',
  'Thiên Hà Thủy': 'nước mưa ngân hà — tâm hồn rộng lượng, giàu cảm hứng nhân văn và có tư duy bao quát toàn cục',
  'Đại Trạch Thổ': 'đất đầm lầy rộng lớn — phóng khoáng, dung nạp đa dạng góc nhìn và có tiềm năng nuôi dưỡng dự án lớn',
  'Thoa Xuyến Kim': 'vàng trang sức trâm vòng — tinh xảo, trọng lễ nghĩa, khéo giao thiệp và có duyên với nghệ thuật, thẩm mỹ',
  'Tang Đố Mộc': 'gỗ cây dâu tằm — cần mẫn, giàu tính phụng sự, giỏi xoay xở linh hoạt để vun đắp đời sống sung túc',
  'Đại Khê Thủy': 'nước khe lớn giữa rừng — năng động, sắc bén, dám dấn thân vào môi trường mới để mở rộng tầm vóc',
  'Sa Trung Thổ': 'đất pha cát bồi — linh hoạt hơn vẻ bề ngoài, biết nhu biết cương để thích ứng với biến chuyển thời cuộc',
  'Thiên Thượng Hỏa': 'ánh nắng mặt trời trên cao — chính trực, hào sảng, giàu năng lượng dẫn dắt và thích sự minh bạch',
  'Thạch Lựu Mộc': 'cây lựu mọc trên đá — ý chí bền gan hiếm có, biết chắt chiu cơ hội trong khó khăn để kết trái ngọt',
  'Đại Hải Thủy': 'nước biển lớn — tầm vóc khoáng đạt, bao dung trăm sông và có khả năng đảm đương trọng trách lớn',
};

const THAN_RESIDENCE_MEANING: Record<string, { title: string; detail: string }> = {
  menh: {
    title: 'Thân Mệnh Đồng Cung (Tự chủ xuyên suốt tiền – hậu vận)',
    detail:
      'Mệnh và Thân quy về một mối cho thấy bạn là người nhất quán, sống đúng với bản sắc riêng từ trẻ tới trung niên. Thành bại hậu vận do chính quyết định và nghị lực cá nhân định đoạt, ít bị người ngoài chi phối.',
  },
  'phuc-duc': {
    title: 'Thân Cư Phúc Đức (Hậu vận trọng đời sống tinh thần & cội nguồn)',
    detail:
      'Từ sau tuổi ba mươi, tâm thế của bạn hướng mạnh về sự bình an nội tâm, phúc ấm dòng họ và giá trị đạo đức. Càng sống thiện lành, bồi đắp nhân duyên tốt thì hậu vận càng thanh thản và gặp may mắn bất ngờ.',
  },
  'quan-loc': {
    title: 'Thân Cư Quan Lộc (Hậu vận gắn liền sự nghiệp & danh vị)',
    detail:
      'Trung vận trở đi bạn đặt tâm huyết lớn vào công danh, chuyên môn và uy tín nghề nghiệp. Thành tựu trong công việc chính là thước đo mang lại niềm vui và vị thế vững chắc cho bạn.',
  },
  'thien-di': {
    title: 'Thân Cư Thiên Di (Hậu vận phát triển nhờ giao thiệp & đi xa)',
    detail:
      'Bạn càng bước ra môi trường rộng lớn, đổi mới không gian sống hoặc mở rộng mạng lưới đối ngoại thì càng dễ gặp cơ hội chuyển mình. Hậu vận gắn nhiều với hoạt động xã hội và sự năng động.',
  },
  'tai-bach': {
    title: 'Thân Cư Tài Bạch (Hậu vận thực tế, trọng quản trị tài chính)',
    detail:
      'Sau tuổi trưởng thành, tư duy của bạn rất thực tế, nhạy bén với dòng tiền và hiệu quả kinh tế. Biết cân đối giữa tích lũy tài sản và an dưỡng sức khỏe sẽ giúp hậu vận sung túc, chủ động.',
  },
  'phu-the': {
    title: 'Thân Cư Phu Thê (Hậu vận chịu ảnh hưởng sâu từ gia đạo & bạn đời)',
    detail:
      'Nửa sau cuộc đời bạn đặt trọng tâm lớn vào tổ ấm và người đồng hành. Sự hòa thuận, thấu hiểu với bạn đời hoặc đối tác thân cận là đòn bẩy quan trọng giúp sự nghiệp lẫn tinh thần an ổn.',
  },
};

const PALACE_DOMAIN_DESCRIPTIONS: Record<string, string> = {
  menh: 'Tâm tính cốt lõi, khí chất bề ngoài, thiên hướng tư duy và nền tảng vận mệnh trọn đời.',
  'phu-mau': 'Mối tương quan với cha mẹ, bậc bề trên, thầy cô và sự nâng đỡ từ gia phong thuở nhỏ.',
  'phuc-duc': 'Đời sống nội tâm, khả năng an hưởng tinh thần và phúc ấm truyền thống của dòng tộc.',
  'dien-trach': 'Nơi ăn chốn ở, tài sản tích lũy bền vững (nhà đất) và môi trường sinh hoạt gia đình.',
  'quan-loc': 'Con đường công danh, năng lực chuyên môn, phong cách làm việc và xu hướng phát triển sự nghiệp.',
  'no-boc': 'Mối quan hệ với bạn bè, cộng sự, cấp dưới và mức độ đắc lực khi phối hợp đội nhóm.',
  'thien-di': 'Khả năng thích ứng khi ra ngoài xã hội, cơ duyên đi xa và ấn tượng trong mắt người xung quanh.',
  'tat-ach': 'Sức đề kháng cơ thể, những vùng sức khỏe cần lưu tâm chăm sóc và cách giải tỏa áp lực.',
  'tai-bach': 'Phương thức tạo ra thu nhập, tư duy quản lý tiền bạc và độ bền của nguồn tài chính.',
  'tu-tuc': 'Nhân duyên với con cái, học trò, hậu bối và khả năng ươm mầm các dự án kế thừa.',
  'phu-the': 'Quan niệm tình cảm, duyên phận hôn nhân, khí chất người bạn đời và cách giữ hòa khí gia đạo.',
  'huynh-de': 'Tình cảm anh chị em ruột thịt, bằng hữu thân thiết và sự tương trợ ngang hàng.',
};

interface MajorStarTrait {
  core: string;
  menh: string;
  quan: string;
  tai: string;
  phuThe: string;
  mieuVuongNote: string;
  hamBinhNote: string;
}

const MAJOR_STAR_TRAITS: Record<string, MajorStarTrait> = {
  'tu-vi': {
    core: 'Đế tinh chủ sự tôn quý, chững chạc, có tầm nhìn bao quát và năng lực tổ chức.',
    menh: 'Khí chất điềm đạm, tự trọng cao, có tố chất dẫn dắt và thích tự chủ định hướng cuộc sống.',
    quan: 'Hợp vai trò quản lý, điều phối chiến lược, hành chính cấp cao hoặc tự xây dựng thương hiệu uy tín.',
    tai: 'Nguồn tài chính gắn với vị thế và chữ tín dài hạn, kiếm tiền bằng tầm nhìn hơn là mưu cầu ngắn hạn.',
    phuThe: 'Người bạn đời thường có bản lĩnh, tự trọng; hai bên cần tôn trọng không gian và tiếng nói của nhau.',
    mieuVuongNote: 'Ở thế sáng sủa, khí độ lãnh đạo khoan hòa, dễ quy tụ hiền tài trợ lực.',
    hamBinhNote: 'Ở thế bình/hãm, cần tránh ôm việc một mình hoặc đặt kỳ vọng quá cao gây cô đơn.',
  },
  'thien-co': {
    core: 'Thiện tinh chủ trí mưu, sự linh hoạt, ham học hỏi và nhạy bén với quy trình, kế hoạch.',
    menh: 'Tư duy sắc sảo, giàu ý tưởng cải tiến, sống nhân hậu và có khả năng thích ứng nhanh với thay đổi.',
    quan: 'Rất hợp công việc tham mưu, công nghệ, phân tích dữ liệu, thiết kế hệ thống, giảng dạy hoặc biên tập.',
    tai: 'Thu nhập đến từ chất xám và chuyên môn; nên có kế hoạch tích lũy dài hạn để tránh dòng tiền luân chuyển quá nhanh.',
    phuThe: 'Tình cảm gắn kết qua sự đồng điệu trí tuệ và trò chuyện; nên giảm suy nghĩ đa đoan để gia đạo nhẹ nhàng.',
    mieuVuongNote: 'Khi đắc địa, mưu lược chín chắn, vừa nhanh nhạy vừa kiên định mục tiêu.',
    hamBinhNote: 'Khi lạc hãm, dễ suy tính quá nhiều dẫn tới phân vân, cần rèn thói quen chốt việc dứt khoát.',
  },
  'thai-duong': {
    core: 'Quang minh tinh chủ sự chính trực, hào sảng, danh tiếng và tinh thần cống hiến cho cộng đồng.',
    menh: 'Tính tình ngay thẳng, nhiệt thành, trọng danh dự và thường chủ động gánh vác trách nhiệm cho tập thể.',
    quan: 'Thuận lợi ở lĩnh vực truyền thông, ngoại giao, giáo dục, pháp luật, dịch vụ công hoặc công việc cần danh tiếng.',
    tai: 'Tiền bạc đi sau uy tín: khi danh tiếng và giá trị đóng góp vững vàng thì tài lộc tự tìm đến, dù hay chi tiêu hào phóng.',
    phuThe: 'Bạn đời là người thẳng thắn, năng động; cần khéo hạ cái tôi trong tranh luận để giữ hơi ấm gia đình.',
    mieuVuongNote: 'Nhật sáng rực rỡ giúp công danh hiển đạt, lời nói có sức thuyết phục lớn.',
    hamBinhNote: 'Nhật trầm về chiều/đêm dễ vất vả lo toan âm thầm, cần chú ý nghỉ ngơi bảo vệ thị lực và tim mạch.',
  },
  'vu-khuc': {
    core: 'Chính tài tinh chủ sự cương nghị, thực tế, kỷ luật cao và năng lực thực thi tài chính sắc bén.',
    menh: 'Con người dứt khoát, nói ít làm nhiều, chịu áp lực giỏi và luôn hướng tới kết quả cụ thể.',
    quan: 'Phù hợp tài chính – ngân hàng, kinh doanh sản xuất, kỹ thuật cơ khí, kiểm toán hoặc vận hành thực chiến.',
    tai: 'Năng lực tạo dựng và quản trị tài sản rất mạnh, giỏi nắm bắt cơ hội thương trường và giữ kỷ luật ngân sách.',
    phuThe: 'Trong tình cảm hơi khô khan vì quá thực tế; kết hôn muộn một chút hoặc học cách sẻ chia mềm mỏng sẽ bền vững hơn.',
    mieuVuongNote: 'Đắc địa giúp tài năng kinh bang tế thế phát huy trọn vẹn, tài lộc dồi dào.',
    hamBinhNote: 'Lạc hãm dễ cứng nhắc cực đoan, nên mềm hóa cách hành xử để tránh hao tài vì nóng vội.',
  },
  'thien-dong': {
    core: 'Phúc tinh chủ sự ôn hòa, nhân hậu, tâm hồn nghệ sĩ và khả năng hóa giải căng thẳng.',
    menh: 'Tính tình hiền hòa, giàu cảm xúc, ưa cuộc sống tự tại văn nhã và dễ tạo thiện cảm với mọi người.',
    quan: 'Hợp ngành dịch vụ chăm sóc khách hàng, văn hóa nghệ thuật, du lịch, ẩm thực, tâm lý hoặc công tác xã hội.',
    tai: 'Tài lộc thường khởi từ tay trắng tự lập, đến một cách tự nhiên nhờ nhân duyên tốt hơn là tranh đoạt gay gắt.',
    phuThe: 'Đời sống tình cảm giàu sự lãng mạn, cảm thông; cần giữ lập trường rõ ràng để tránh dao động cảm xúc.',
    mieuVuongNote: 'Sáng sủa mang lại phúc lộc dồi dào, tinh thần lạc quan trẻ trung lâu dài.',
    hamBinhNote: 'Bình/hãm dễ thay đổi sở thích hoặc cả nể, cần rèn kỷ luật hoàn thành mục tiêu đến cùng.',
  },
  'liem-trinh': {
    core: 'Chính trị & đào hoa thứ tinh chủ nguyên tắc thanh liêm, tự trọng cao xen lẫn nét cá tính cuốn hút.',
    menh: 'Thẳng thắn, phân minh yêu ghét, trọng quy tắc đạo đức nhưng đời sống nội tâm lại rất giàu đam mê.',
    quan: 'Hợp pháp chế, kiểm sát, quản trị nhân sự, hành chính kỷ luật hoặc lĩnh vực thiết kế mỹ thuật tinh xảo.',
    tai: 'Kiếm tiền trong môi trường cạnh tranh rõ ràng, cần tuân thủ chặt quy định pháp lý để giữ tài lộc bền lâu.',
    phuThe: 'Duyên tình sâu đậm nhưng dễ nảy sinh ghen tuông hoặc khắt khe; bao dung hơn sẽ giữ được hạnh phúc ấm êm.',
    mieuVuongNote: 'Miếu vượng biến sự nghiêm cẩn thành uy tín thanh cao và bản lĩnh quản trị vững vàng.',
    hamBinhNote: 'Lạc hãm cần đặc biệt giữ tâm bình hòa, tránh va chạm thị phi hoặc tranh chấp giấy tờ.',
  },
  'thien-phu': {
    core: 'Lệnh tinh & kho tàng thiên lộc chủ sự bao dung, điềm tĩnh, giỏi tích lũy và giữ gìn cơ nghiệp.',
    menh: 'Phong thái ung dung, chín chắn, sống có trước có sau và biết cân bằng khéo léo giữa lý trí với tình cảm.',
    quan: 'Thuận lợi trong quản lý tài sản, tài chính doanh nghiệp, bất động sản, hậu cần hoặc điều hành tổ chức ổn định.',
    tai: 'Là ngôi sao kho lộc bậc nhất: giỏi giữ tiền, tích sản chắc chắn và hiếm khi rơi vào cảnh thiếu hụt bị động.',
    phuThe: 'Gia đạo ổn định, bạn đời chu đáo biết vun vén tổ ấm và coi trọng truyền thống gia đình.',
    mieuVuongNote: 'Kho lộc đầy đặn, gặp cát tinh hội hợp thì cả danh lẫn lợi đều bền vững.',
    hamBinhNote: 'Nếu thiếu Lộc hoặc gặp Tuần/Triệt ("kho trống"), cần chủ động đổi mới kỹ năng thay vì an phận.',
  },
  'thai-am': {
    core: 'Phú tinh & mẫu nghi tinh chủ sự tinh tế, dịu dàng, giàu chiều sâu nội tâm và duyên điền sản.',
    menh: 'Nhạy cảm, chu đáo, giàu thẩm mỹ, bề ngoài mềm mỏng nhưng bên trong bền bỉ và biết lo xa.',
    quan: 'Hợp tài chính đầu tư dài hạn, bất động sản, văn học nghệ thuật, y dược chăm sóc, giáo dục hoặc nội thất.',
    tai: 'Tài lộc tích tụ êm đềm như trăng rằm, rất có duyên tích lũy nhà đất và các khoản đầu tư an toàn dài hạn.',
    phuThe: 'Tình cảm nhẹ nhàng, sâu lắng; người bạn đời tinh tế, giàu sự chăm sóc và gắn bó với gia đình.',
    mieuVuongNote: 'Trăng sáng ban đêm giúp tâm trí thanh tịnh, điền tài sung túc và nhân duyên tốt đẹp.',
    hamBinhNote: 'Trăng mờ ban ngày dễ đa sầu đa cảm, nên chia sẻ tâm tư thay vì giữ nỗi lo một mình.',
  },
  'tham-lang': {
    core: 'Đào hoa & dục vọng tinh chủ tài giao tế linh hoạt, đa tài đa nghệ và khát vọng trải nghiệm phong phú.',
    menh: 'Hoạt bát, khéo ứng xử, ham tìm hiểu nhiều lĩnh vực từ thực tế đời sống đến triết lý tâm linh.',
    quan: 'Phù hợp đối ngoại, kinh doanh thương mại, giải trí, truyền thông, ẩm thực hoặc ngành nghề đổi mới liên tục.',
    tai: 'Nhạy bén với cơ hội thị trường, có duyên khoản thu bất ngờ nhưng cần kiểm soát chi tiêu theo hứng thú.',
    phuThe: 'Sức hút nhân duyên lớn; nên kết hôn khi tâm tính đã chín chắn để gia đạo vững vàng trước cám dỗ bên ngoài.',
    mieuVuongNote: 'Đắc địa giúp chuyển hóa tham vọng thành động lực sáng tạo và tài ngoại giao xuất sắc.',
    hamBinhNote: 'Lạc hãm cần tiết chế ham muốn dàn trải, tránh sa vào cuộc vui quá đà làm phân tán sự nghiệp.',
  },
  'cu-mon': {
    core: 'Ám tinh chủ khẩu tài, tư duy phản biện sắc bén, óc nghiên cứu chuyên sâu và đi tìm bản chất sự thật.',
    menh: 'Suy nghĩ thấu đáo, ăn nói có lý lẽ chặt chẽ, không dễ tin lời bề nổi mà luôn tự mình kiểm chứng.',
    quan: 'Rất hợp luật sư, giảng viên, nhà nghiên cứu, tư vấn chuyên gia, ngoại ngữ, truyền thông hoặc kiểm định.',
    tai: 'Tài lộc sinh ra từ lời nói, tri thức chuyên môn và uy tín tư vấn; cẩn trọng thị phi hợp đồng khi giao dịch.',
    phuThe: 'Vợ chồng dễ tranh luận đúng – sai chi tiết; học cách lắng nghe bằng sự cảm thông hơn là lý lẽ sẽ êm ấm.',
    mieuVuongNote: 'Cự Môn sáng gặp Thái Dương chiếu giúp lời nói thành kim ngọc, nổi danh nhờ học thuật.',
    hamBinhNote: 'Khi lạc hãm dễ vướng hiểu lầm lời ăn tiếng nói, nên chọn cách góp ý khéo léo, kiệm lời đúng lúc.',
  },
  'thien-tuong': {
    core: 'Ấn tinh chủ lòng chính nghĩa, trọng chữ tín, phong thái đĩnh đạc và tinh thần phò tá tận tâm.',
    menh: 'Ngay thẳng, lịch thiệp, thấy việc bất bình không làm ngơ, luôn giữ uy tín và hình ảnh chỉn chu.',
    quan: 'Hợp công tác tham mưu cấp cao, quản lý hành chính, nhân sự, đối ngoại, y tế hoặc đại diện thương hiệu.',
    tai: 'Nguồn thu ổn định từ lương bổng, chức vụ và sự tín nhiệm lâu năm của tổ chức, đối tác.',
    phuThe: 'Trọng nghĩa vợ chồng, bạn đời đàng hoàng chững chạc và cùng nhau giữ gìn nề nếp gia phong.',
    mieuVuongNote: 'Ấn tín sáng rõ giúp được cấp trên tin dùng, đồng nghiệp nể trọng.',
    hamBinhNote: 'Gặp Triệt hoặc sát tinh dễ vất vả vì gánh việc thay người khác, cần phân định rõ ranh giới trách nhiệm.',
  },
  'thien-luong': {
    core: 'Ấm tinh & thọ tinh chủ phúc hậu, nguyên tắc đạo lý, trí tuệ điềm tĩnh và duyên che chở giải nạn.',
    menh: 'Tâm tính thiện lương, chín chắn trước tuổi, thích khuyên bảo giúp người và sống trọng đạo lý.',
    quan: 'Rất hợp y dược, giáo dục, thanh tra giám sát, cố vấn cao cấp, nghiên cứu học thuật hoặc từ thiện xã hội.',
    tai: 'Không đặt nặng tranh đoạt đồng tiền bằng mọi giá; tài lộc đủ đầy bền vững nhờ phúc đức và uy tín chuyên môn.',
    phuThe: 'Tình nghĩa vợ chồng thiên về sự bao dung, chở che như tri kỷ; hợp kết duyên với người chín chắn.',
    mieuVuongNote: 'Đắc địa giúp gặp dữ hóa lành, càng lớn tuổi càng có uy vọng cao.',
    hamBinhNote: 'Lạc hãm dễ lo nghĩ chuyện bao đồng hoặc hơi cầu toàn cổ điển, nên mở lòng đón cái mới.',
  },
  'that-sat': {
    core: 'Quyền tinh & tướng tinh chủ sự quả cảm, độc lập, quyết liệt hành động và bản lĩnh tiên phong.',
    menh: 'Khí phách mạnh mẽ, dám đương đầu thử thách khó, không ngại làm lại từ đầu để vươn tới đỉnh cao.',
    quan: 'Hợp khởi nghiệp mở thị trường, lực lượng kỷ luật, kỹ thuật công nghiệp, phẫu thuật y khoa hoặc quản trị khủng hoảng.',
    tai: 'Dám chấp nhận rủi ro có tính toán để đột phá tài chính; cần lập quỹ dự phòng chắc chắn sau mỗi đợt thắng lợi.',
    phuThe: 'Cá tính đôi bên đều mạnh mẽ; kết hôn muộn hoặc chọn người bạn đời độc lập, thấu hiểu công việc sẽ hòa hợp.',
    mieuVuongNote: 'Thất Sát triều đẩu/miếu địa tạo nên phong thái đại tướng quyết đoán, lập nghiệp lớn từ thực lực.',
    hamBinhNote: 'Lạc hãm dễ nóng nảy gãy đổ giữa chừng, cần rèn chữ Nhẫn và chuẩn bị phương án lùi an toàn.',
  },
  'pha-quan': {
    core: 'Hao tinh & tiên phong tinh chủ sự cách tân táo bạo, phá bỏ lối mòn cũ để kiến tạo cục diện mới.',
    menh: 'Tràn đầy năng lượng đổi mới, thẳng tính, ghét sự trì trệ rập khuôn và luôn muốn tự tay cải tổ mọi việc.',
    quan: 'Phù hợp R&D sáng tạo, tái cấu trúc doanh nghiệp, công nghệ mới, kiến trúc xây dựng hoặc vận tải logistics.',
    tai: 'Dòng tiền biến động theo các chu kỳ đầu tư lớn: thường phải chi ra mở đường trước rồi mới thu về thành quả đậm.',
    phuThe: 'Tình duyên trải qua thử thách mới bền chặt; hai người cần cùng nhau đổi mới đời sống chung để tránh nhàm chán.',
    mieuVuongNote: 'Đắc địa giúp sức phá cũ lập mới đi đúng hướng, tạo bước ngoặt đột phá ngoạn mục.',
    hamBinhNote: 'Lạc hãm cần kiềm chế quyết định đập bỏ bốc đồng khi chưa chuẩn bị xong nền móng thay thế.',
  },
};

const MINOR_STAR_EXPLANATIONS: Record<string, string> = {
  'loc-ton': 'Thiên lộc trời ban — mang lại sự cẩn trọng tài chính, tích lũy chắc chắn và khả năng hóa giải hung nguy.',
  'ta-phu': 'Sao trợ lực đồng hành — dễ có cộng sự, đồng nghiệp hoặc người thân kề vai sát cánh giúp sức.',
  'huu-bat': 'Sao phối hợp khéo léo — tăng sự mềm dẻo giao tiếp và khả năng xoay xở nhiều hướng.',
  'van-xuong': 'Văn tinh chính thống — tư duy mạch lạc, giỏi văn chương, học thuật, bằng cấp và giấy tờ.',
  'van-khuc': 'Văn tinh tài hoa — nhạy cảm nghệ thuật, khéo ăn nói thuyết phục và giàu trực giác thẩm mỹ.',
  'thien-khoi': 'Dương quý nhân — dễ gặp bậc bề trên, thầy tốt hoặc cơ hội nâng đỡ công khai minh bạch.',
  'thien-viet': 'Âm quý nhân — thường có sự giúp đỡ thầm lặng đúng lúc gặp việc khó cần tháo gỡ.',
  'kinh-duong': 'Hình tinh sắc bén — tăng tính quyết liệt cạnh tranh nhưng cần tránh nóng nảy va chạm trực diện.',
  'da-la': 'Ám kỵ tinh — nhắc nhở sự kiên nhẫn vượt qua trì hoãn, tránh để việc dây dưa kéo dài.',
  'dia-khong': 'Không vong tinh — tư duy phá cách khác thường; cần thực tế hóa ý tưởng và tránh đầu cơ mạo hiểm.',
  'dia-kiep': 'Kiếp sát tinh — biến động nhanh bất ngờ; hành sự cần có quỹ dự phòng và giữ kỷ luật rủi ro.',
  'hoa-tinh': 'Hỏa sát tinh — phản ứng bùng nổ nhanh; biết kiểm soát cơn nóng giận sẽ biến thành sức bật hành động.',
  'linh-tinh': 'Âm hỏa tinh — nhạy bén ngầm, suy tính sâu; cần giải tỏa căng thẳng nội tâm đều đặn.',
};

const TU_HOA_EXPLANATIONS = {
  loc: 'Hóa Lộc đem lại duyên may tài lộc, sự hanh thông nhân duyên và nguồn lực khởi đầu thuận lợi.',
  quyen: 'Hóa Quyền tăng bản lĩnh tự chủ, tiếng nói trọng lượng và khát vọng nắm quyền điều phối.',
  khoa: 'Hóa Khoa ban cho sự minh triết, học thức uy tín và khả năng giải nguy êm đẹp bằng trí tuệ.',
  ky: 'Hóa Kỵ là điểm nhắc nhở cần dồn tâm sức nhiều hơn, cẩn trọng thị phi giấy tờ và rèn tính kiên nhẫn.',
} as const;

const BRIGHTNESS_FULL_NAME = {
  M: 'Miếu địa (rất sáng, phát huy trọn vẹn ưu điểm)',
  V: 'Vượng địa (khí lực dồi dào, thuận lợi hành sự)',
  Đ: 'Đắc địa (đúng vị trí, đủ sức xoay chuyển tốt)',
  B: 'Bình hòa (ổn định vừa phải, tùy thuộc sao hội chiếu)',
  H: 'Lạc hãm (ánh sáng thu hẹp, cần kiên trì rèn luyện để bù đắp)',
} as const;

export interface TuViOverviewSection {
  napAmTitle: string;
  napAmParagraph: string;
  amDuongTitle: string;
  amDuongParagraph: string;
  menhCucTitle: string;
  menhCucParagraph: string;
  thanTitle: string;
  thanParagraph: string;
}

export interface KeyPalaceReading {
  palaceId: 'menh' | 'quan-loc' | 'tai-bach' | 'phu-the';
  palaceName: string;
  chiName: string;
  headline: string;
  paragraphs: [string, string];
  highlights: string[];
}

export interface SelectedPalaceStarBreakdown {
  id: string;
  name: string;
  kindLabel: string;
  stateLabel: string;
  explanation: string;
}

export interface SelectedPalaceInspection {
  palaceName: string;
  chiName: string;
  isThan: boolean;
  daiHanAge: number;
  domainSummary: string;
  tuanTrietNote: string | null;
  starsBreakdown: SelectedPalaceStarBreakdown[];
  conjoinedPalaces: Array<{
    relation: 'Tam Hợp' | 'Xung Chiếu';
    palaceName: string;
    chiName: string;
    starsSummary: string;
  }>;
}

export interface TuViDeepInterpretation {
  menhBaseElement: NguHanh;
  overview: TuViOverviewSection;
  fourKeyPalaces: KeyPalaceReading[];
}

function summarizeModifiersInPalace(palace: TuViPalace): {
  catNames: string[];
  satNames: string[];
  tuHoaNotes: string[];
} {
  const catNames = palace.minorStars
    .filter((s) => s.nature === 'cat')
    .map((s) => s.name);
  const satNames = palace.minorStars
    .filter((s) => s.nature === 'hung')
    .map((s) => s.name);

  const tuHoaNotes: string[] = [];
  for (const s of [...palace.majorStars, ...palace.minorStars]) {
    if (s.tuHoa) {
      tuHoaNotes.push(`${s.name} ${TU_HOA_EXPLANATIONS[s.tuHoa]}`);
    }
  }

  return { catNames, satNames, tuHoaNotes };
}

function buildKeyPalaceReading(
  chart: TuViChart,
  palaceId: 'menh' | 'quan-loc' | 'tai-bach' | 'phu-the',
  domainKey: 'menh' | 'quan' | 'tai' | 'phuThe'
): KeyPalaceReading {
  const palace =
    chart.palaces.find((p) => p.palaceId === palaceId) ??
    chart.palaces[chart.menhChiIndex];
  const oppositePalace = chart.palaces[posMod(palace.chiIndex + 6, 12)];

  const isVoChinhDieu = palace.majorStars.length === 0;
  const effectiveMajors = isVoChinhDieu
    ? oppositePalace.majorStars
    : palace.majorStars;

  const starNamesHeadline = isVoChinhDieu
    ? effectiveMajors.length > 0
      ? `Vô Chính Diệu (Mượn ${effectiveMajors.map((s) => s.name).join(' – ')} cung ${oppositePalace.palaceName} xung chiếu)`
      : 'Vô Chính Diệu'
    : palace.majorStars
        .map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ''}`)
        .join(' · ');

  // Đoạn 1: Chính tinh + Độ sáng
  let p1 = '';
  if (isVoChinhDieu) {
    p1 = `Cung ${palace.palaceName} an tại ${palace.chiName} thuộc thế Vô Chính Diệu, tức không có Chính Tinh đóng trực tiếp mà tiếp nhận ánh sáng từ cung đối diện là ${oppositePalace.palaceName} (${oppositePalace.chiName}). `;
    if (effectiveMajors.length > 0) {
      const borrowedTraits = effectiveMajors
        .map((s) => MAJOR_STAR_TRAITS[s.id]?.[domainKey] ?? '')
        .filter(Boolean)
        .join(' ');
      p1 += `Nhờ bộ sao ${effectiveMajors.map((s) => s.name).join(', ')} chiếu sang, phương diện này mang sắc thái linh hoạt, dễ thích ứng theo hoàn cảnh: ${borrowedTraits}`;
    } else {
      p1 +=
        'Điều này tạo nên sự mềm dẻo cao độ, kết quả thực tế phụ thuộc lớn vào nỗ lực rèn luyện và các phụ tinh hội hợp.';
    }
  } else {
    const parts: string[] = [];
    for (const star of palace.majorStars) {
      const trait = MAJOR_STAR_TRAITS[star.id];
      if (!trait) continue;
      const isBright =
        star.brightness === 'M' ||
        star.brightness === 'V' ||
        star.brightness === 'Đ';
      const brightSentence = isBright ? trait.mieuVuongNote : trait.hamBinhNote;
      parts.push(
        `Sao ${star.name} tọa thủ tại ${palace.chiName} (${star.brightness ? BRIGHTNESS_FULL_NAME[star.brightness] : 'ổn định'}): ${trait[domainKey]} ${brightSentence}`
      );
    }
    p1 = parts.join(' ');
  }

  // Đoạn 2: Cát/Sát tinh, Tứ Hóa, Tuần/Triệt & Tam Hợp hội chiếu
  const { catNames, satNames, tuHoaNotes } = summarizeModifiersInPalace(palace);
  const tamHop1 = chart.palaces[posMod(palace.chiIndex + 4, 12)];
  const tamHop2 = chart.palaces[posMod(palace.chiIndex + 8, 12)];
  const tamHopMajorNames = [
    ...tamHop1.majorStars.map((s) => s.name),
    ...tamHop2.majorStars.map((s) => s.name),
  ];

  const p2Sentences: string[] = [];
  if (catNames.length > 0) {
    p2Sentences.push(
      `Trong cung có cát tinh (${catNames.join(', ')}) phò tá, giúp tăng thêm quý nhân trợ lực và sự thuận lợi khi triển khai kế hoạch.`
    );
  }
  if (satNames.length > 0) {
    p2Sentences.push(
      `Sự hiện diện của sát tinh (${satNames.join(', ')}) tạo động lực bứt phá mạnh mẽ nhưng cũng nhắc nhở bạn giữ kỷ luật, tránh nóng vội quyết định cảm tính.`
    );
  }
  if (tuHoaNotes.length > 0) {
    p2Sentences.push(tuHoaNotes.join(' '));
  }
  if (palace.hasTriet || palace.hasTuan) {
    const lockName =
      palace.hasTriet && palace.hasTuan
        ? 'cả Tuần lẫn Triệt'
        : palace.hasTriet
          ? 'Triệt Lộ'
          : 'Tuần Không';
    p2Sentences.push(
      `Cung chịu tác động của ${lockName}: tiền vận thường phải tự lực xoay xở, trải qua vài phen thử thách rèn giũa rồi từ trung vận trở đi mới mở thông bền vững.`
    );
  }
  if (tamHopMajorNames.length > 0) {
    p2Sentences.push(
      `Xét rộng trong Tam Hợp (${tamHop1.palaceName} – ${tamHop2.palaceName}), cung này còn đón khí hội chiếu của ${tamHopMajorNames.slice(0, 4).join(', ')}, giúp bức tranh vận trình thêm chiều sâu liên kết.`
    );
  }

  const p2 =
    p2Sentences.join(' ') ||
    `Cung ${palace.palaceName} giữ cấu trúc thanh thuần, ít biến động phức tạp; bạn càng kiên trì bồi đắp từng bước thực tế thì nền tảng ở cung này càng vững chắc.`;

  const highlights: string[] = [];
  if (palace.isThan) {
    highlights.push('Thân cư tại đây (Trọng tâm hậu vận)');
  }
  highlights.push(`Đại vận khởi năm ${palace.daiHanAge} tuổi`);
  if (catNames.length > 0) {
    highlights.push(`Cát tinh: ${catNames.join(', ')}`);
  }
  if (satNames.length > 0) {
    highlights.push(`Cần tiết chế: ${satNames.join(', ')}`);
  }

  return {
    palaceId,
    palaceName: palace.palaceName,
    chiName: palace.chiName,
    headline: starNamesHeadline,
    paragraphs: [p1, p2],
    highlights,
  };
}

/**
 * Xuất Bản Luận Giải Chuyên Sâu cho toàn bộ Lá Số Tử Vi.
 */
export function interpretTuViChart(chart: TuViChart): TuViDeepInterpretation {
  const yearPillar = chart.lunarDay.yearPillar;
  const menhNapAm = getNapAmFromCanChi(yearPillar.canIndex, yearPillar.chiIndex);
  const menhEl = menhNapAm.element;
  const cucEl = CUC_NUMBER_TO_ELEMENT[chart.cucNumber];

  // 1. Bản Mệnh Nạp Âm
  const imagery =
    NAP_AM_IMAGERY[menhNapAm.name] ??
    `hành ${ELEMENT_VI[menhEl]} mang nội lực riêng biệt của tuổi ${yearPillar.name}`;
  const napAmTitle = `Bản Mệnh ${menhNapAm.name} (Hành ${ELEMENT_VI[menhEl]})`;
  const napAmParagraph = `Sinh năm Âm lịch ${yearPillar.name}, Bản Mệnh của bạn thuộc ${menhNapAm.name} — hình tượng ${imagery}. Đây là gốc khí chất bẩm sinh đi theo bạn xuyên suốt mọi giai đoạn cuộc đời.`;

  // 2. Âm Dương Thuận / Nghịch Lý
  const isYangYear = yearPillar.canIndex % 2 === 0;
  const isYangMenhPalace = chart.menhChiIndex % 2 === 0;
  const isThuanLy = isYangYear === isYangMenhPalace;
  const menhPalace = chart.palaces[chart.menhChiIndex];

  const amDuongTitle = isThuanLy
    ? 'Âm Dương Thuận Lý (Thuận dòng hoàn cảnh)'
    : 'Âm Dương Nghịch Lý (Bản lĩnh vượt thử thách)';
  const amDuongParagraph = isThuanLy
    ? `Tuổi ${yearPillar.name} thuộc ${isYangYear ? 'Dương' : 'Âm'}, cung Mệnh lại an tại cung ${menhPalace.chiName} (${isYangMenhPalace ? 'cung Dương' : 'cung Âm'}) nên đạt thế Âm Dương Thuận Lý. Chí hướng cá nhân dễ hòa nhịp với môi trường sống, bước đi đầu đời tương đối êm thuận và dễ nhận được sự đồng cảm.`
    : `Tuổi ${yearPillar.name} thuộc ${isYangYear ? 'Dương' : 'Âm'} nhưng cung Mệnh an tại cung ${menhPalace.chiName} (${isYangMenhPalace ? 'cung Dương' : 'cung Âm'}) tạo thế Âm Dương Nghịch Lý. Cổ nhân coi đây là mẫu người tự tay rèn ngọc: thuở đầu thường phải nỗ lực gấp đôi để vượt qua sức ỳ hoàn cảnh, nhờ vậy ý chí độc lập rất mạnh và thành quả lập được vô cùng vững chãi.`;

  // 3. Tương quan Mệnh – Cục
  let menhCucTitle = '';
  let menhCucParagraph = '';
  if (GENERATES[cucEl] === menhEl) {
    menhCucTitle = `Cục Sinh Mệnh (${chart.cucName} sinh Mệnh ${ELEMENT_VI[menhEl]})`;
    menhCucParagraph = `Cục (${chart.cucName} — hành ${ELEMENT_VI[cucEl]}) tương sinh cho Bản Mệnh hành ${ELEMENT_VI[menhEl]}. Môi trường xã hội và thời cuộc có xu hướng nâng đỡ, tiếp sức cho bạn; khi bước ra ngoài làm việc dễ gặp hoàn cảnh thuận lợi hoặc quý nhân mở lối.`;
  } else if (cucEl === menhEl) {
    menhCucTitle = `Mệnh Cục Tỷ Hòa (Đồng hành ${ELEMENT_VI[menhEl]})`;
    menhCucParagraph = `Bản Mệnh và ${chart.cucName} cùng thuộc hành ${ELEMENT_VI[menhEl]}, đạt thế Tỷ Hòa tự chủ. Bạn dễ hòa nhập với môi trường xung quanh mà không đánh mất bản sắc, tiến lùi đều giữ được thế cân bằng vững chãi.`;
  } else if (GENERATES[menhEl] === cucEl) {
    menhCucTitle = `Mệnh Sinh Cục (Mệnh ${ELEMENT_VI[menhEl]} sinh ${chart.cucName})`;
    menhCucParagraph = `Bản Mệnh hành ${ELEMENT_VI[menhEl]} sinh xuất cho ${chart.cucName} (hành ${ELEMENT_VI[cucEl]}). Bạn là người sống có trách nhiệm, hay bỏ công sức vun đắp cho tập thể, gia đình trước; tuy vất vả cống hiến nhưng đổi lại được uy tín và sự quý trọng lâu dài.`;
  } else if (
    (menhEl === 'kim' && cucEl === 'moc') ||
    (menhEl === 'moc' && cucEl === 'tho') ||
    (menhEl === 'tho' && cucEl === 'thuy') ||
    (menhEl === 'thuy' && cucEl === 'hoa') ||
    (menhEl === 'hoa' && cucEl === 'kim')
  ) {
    menhCucTitle = `Mệnh Khắc Cục (Mệnh ${ELEMENT_VI[menhEl]} chế ${chart.cucName})`;
    menhCucParagraph = `Bản Mệnh hành ${ELEMENT_VI[menhEl]} khắc chế ${chart.cucName} (hành ${ELEMENT_VI[cucEl]}). Bạn có ý chí làm chủ hoàn cảnh rất cao, không chịu khuất phục trước khó khăn; chỉ cần bồi dưỡng thêm sự mềm mỏng khi hợp tác thì sẽ gặt hái thành tựu thực chất.`;
  } else {
    menhCucTitle = `Cục Khắc Mệnh (${chart.cucName} thử thách Mệnh ${ELEMENT_VI[menhEl]})`;
    menhCucParagraph = `${chart.cucName} (hành ${ELEMENT_VI[cucEl]}) khắc Bản Mệnh hành ${ELEMENT_VI[menhEl]}, báo hiệu môi trường bên ngoài đặt ra nhiều bài toán khắt khe. Bí quyết thành công của bạn là "lấy nhu thắng cương": chuẩn bị kỹ năng chuyên môn sâu và thuận theo thời thế thay vì đối đầu cứng nhắc.`;
  }

  // 4. Ý nghĩa Cung Thân (Hậu vận)
  const thanPalace = chart.palaces[chart.thanChiIndex];
  const thanInfo = THAN_RESIDENCE_MEANING[thanPalace.palaceId] ?? {
    title: `Thân Cư ${thanPalace.palaceName}`,
    detail: `Từ trung vận trở đi, trọng tâm suy nghĩ và hành động của bạn gắn chặt với cung ${thanPalace.palaceName} tại ${thanPalace.chiName}.`,
  };

  const fourKeyPalaces: KeyPalaceReading[] = [
    buildKeyPalaceReading(chart, 'menh', 'menh'),
    buildKeyPalaceReading(chart, 'quan-loc', 'quan'),
    buildKeyPalaceReading(chart, 'tai-bach', 'tai'),
    buildKeyPalaceReading(chart, 'phu-the', 'phuThe'),
  ];

  return {
    menhBaseElement: menhEl,
    overview: {
      napAmTitle,
      napAmParagraph,
      amDuongTitle,
      amDuongParagraph,
      menhCucTitle,
      menhCucParagraph,
      thanTitle: `${thanInfo.title} · Tọa cung ${thanPalace.chiName}`,
      thanParagraph: thanInfo.detail,
    },
    fourKeyPalaces,
  };
}

function explainSingleStarInPalace(
  star: TuViStarPlacement,
  palace: TuViPalace
): SelectedPalaceStarBreakdown {
  if (star.kind === 'chinh-tinh') {
    const trait = MAJOR_STAR_TRAITS[star.id];
    const brightCode = star.brightness ?? 'B';
    const isBright = brightCode === 'M' || brightCode === 'V' || brightCode === 'Đ';
    const stateLabel = `${BRIGHTNESS_FULL_NAME[brightCode]}${
      star.tuHoa
        ? ` · Kèm ${
            star.tuHoa === 'loc'
              ? 'Hóa Lộc'
              : star.tuHoa === 'quyen'
                ? 'Hóa Quyền'
                : star.tuHoa === 'khoa'
                  ? 'Hóa Khoa'
                  : 'Hóa Kỵ'
          }`
        : ''
    }`;
    const baseText = trait
      ? `${trait.core} ${isBright ? trait.mieuVuongNote : trait.hamBinhNote}`
      : `Chính tinh chủ đạo định hình khí chất của cung ${palace.palaceName}.`;
    const tuHoaAddon = star.tuHoa ? ` ${TU_HOA_EXPLANATIONS[star.tuHoa]}` : '';

    return {
      id: star.id,
      name: star.name,
      kindLabel: 'Chính Tinh',
      stateLabel,
      explanation: `${baseText}${tuHoaAddon}`,
    };
  }

  const minorBase =
    MINOR_STAR_EXPLANATIONS[star.id] ??
    `Phụ tinh bổ trợ sắc thái cho cung ${palace.palaceName}.`;
  const tuHoaAddon = star.tuHoa ? ` ${TU_HOA_EXPLANATIONS[star.tuHoa]}` : '';
  const stateLabel =
    star.nature === 'cat'
      ? 'Phụ tinh Cát (Trợ lực)'
      : star.nature === 'hung'
        ? 'Sát/Bại tinh (Cần rèn kỷ luật)'
        : 'Phụ tinh Trung tính';

  return {
    id: star.id,
    name: star.name,
    kindLabel: 'Phụ Tinh',
    stateLabel: star.tuHoa
      ? `${stateLabel} · Kèm ${
          star.tuHoa === 'loc'
            ? 'Hóa Lộc'
            : star.tuHoa === 'quyen'
              ? 'Hóa Quyền'
              : star.tuHoa === 'khoa'
                ? 'Hóa Khoa'
                : 'Hóa Kỵ'
        }`
      : stateLabel,
    explanation: `${minorBase}${tuHoaAddon}`,
  };
}

function formatPalaceStarsBrief(palace: TuViPalace): string {
  const majorStr =
    palace.majorStars.length > 0
      ? palace.majorStars
          .map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ''}`)
          .join(', ')
      : 'Vô Chính Diệu';
  const notableMinors = palace.minorStars
    .filter((s) => s.tuHoa || s.nature === 'cat')
    .slice(0, 3)
    .map((s) => s.name);
  return notableMinors.length > 0
    ? `${majorStr} · Phụ tinh: ${notableMinors.join(', ')}`
    : majorStr;
}

/**
 * Luận giải chi tiết cho bất kỳ cung nào người dùng đang bấm chọn trên Thiên Bàn (1..12).
 */
export function inspectSelectedTuViPalace(
  chart: TuViChart,
  selectedChiIndex: number
): SelectedPalaceInspection {
  const idx = posMod(selectedChiIndex, 12);
  const palace = chart.palaces[idx];
  const domainSummary =
    PALACE_DOMAIN_DESCRIPTIONS[palace.palaceId] ??
    `Cung chức năng phản ánh phương diện ${palace.palaceName} trên lá số.`;

  let tuanTrietNote: string | null = null;
  if (palace.hasTriet && palace.hasTuan) {
    tuanTrietNote =
      'Cung này có đồng thời Tuần Không và Triệt Lộ: giai đoạn đầu có sự thu liễm hoặc thử thách đổi hướng, càng về trung – hậu vận càng chín chắn và giảm bớt tính hung của sát tinh.';
  } else if (palace.hasTriet) {
    tuanTrietNote =
      'Triệt Lộ án ngữ tại cung: tác động mạnh ở tiền vận (trước tuổi 30), giúp rèn sự cẩn trọng kỹ lưỡng trước khi mở lối hanh thông về sau.';
  } else if (palace.hasTuan) {
    tuanTrietNote =
      'Tuần Không tọa cung: ảnh hưởng êm nhưng bền suốt trung – hậu vận, hướng cung này về chiều sâu nội tâm, giảm bớt sự xốc nổi bề nổi.';
  }

  const starsBreakdown: SelectedPalaceStarBreakdown[] = [
    ...palace.majorStars.map((s) => explainSingleStarInPalace(s, palace)),
    ...palace.minorStars.map((s) => explainSingleStarInPalace(s, palace)),
  ];

  const tamA = chart.palaces[posMod(idx + 4, 12)];
  const tamB = chart.palaces[posMod(idx + 8, 12)];
  const xung = chart.palaces[posMod(idx + 6, 12)];

  return {
    palaceName: palace.palaceName,
    chiName: palace.chiName,
    isThan: palace.isThan,
    daiHanAge: palace.daiHanAge,
    domainSummary,
    tuanTrietNote,
    starsBreakdown,
    conjoinedPalaces: [
      {
        relation: 'Xung Chiếu',
        palaceName: xung.palaceName,
        chiName: xung.chiName,
        starsSummary: formatPalaceStarsBrief(xung),
      },
      {
        relation: 'Tam Hợp',
        palaceName: tamA.palaceName,
        chiName: tamA.chiName,
        starsSummary: formatPalaceStarsBrief(tamA),
      },
      {
        relation: 'Tam Hợp',
        palaceName: tamB.palaceName,
        chiName: tamB.chiName,
        starsSummary: formatPalaceStarsBrief(tamB),
      },
    ],
  };
}
