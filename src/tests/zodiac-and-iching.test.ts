import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getNapAmFromCanChi } from '@/lib/engines/can-chi';
import {
  getAllClassicalHexagrams,
  getAllHexagrams,
  getAllZodiacs,
  getClassicalHexagramByNumber,
} from '@/lib/east-data';
import { chonLoiGiai, selectChuHyReading } from '@/lib/engines/chu-hy-rule';
import {
  computeCungPhiBatTrach,
  evaluateZodiacBirthLookup,
} from '@/lib/engines/zodiac-personalize';
import { GET as getKinhDichApi } from '@/app/api/kinh-dich/route';

describe('Kiểm thử toàn diện 64 Quẻ Kinh Dịch (cổ văn + lời khuyên hành động) & 12 Con Giáp (60 Nạp Âm)', () => {
  it('tất cả 64 quẻ trong hexagrams-64.json đều đầy đủ tenHan, giải nghĩa đời thường, nên/không nên làm và 4 khía cạnh không rỗng', () => {
    const hexagrams = getAllHexagrams();
    expect(hexagrams).toHaveLength(64);

    for (let i = 0; i < 64; i += 1) {
      const h = hexagrams[i];
      expect(h.number).toBe(i + 1);
      expect(h.tenHan.trim().length).toBeGreaterThanOrEqual(2);
      expect(h.giaiNghiaDoiThuong.trim().length).toBeGreaterThanOrEqual(40);
      expect(h.giaiNghiaDoiThuong).not.toContain('...');
      expect(h.nenLam.length).toBeGreaterThanOrEqual(3);
      expect(h.khongNenLam.length).toBeGreaterThanOrEqual(3);

      for (const item of [...h.nenLam, ...h.khongNenLam]) {
        expect(item.trim().length).toBeGreaterThanOrEqual(15);
        expect(item).not.toContain('...');
      }

      expect(h.khiaCanh.congViec.trim().length).toBeGreaterThanOrEqual(20);
      expect(h.khiaCanh.taiChinh.trim().length).toBeGreaterThanOrEqual(20);
      expect(h.khiaCanh.tinhCam.trim().length).toBeGreaterThanOrEqual(20);
      expect(h.khiaCanh.sucKhoe.trim().length).toBeGreaterThanOrEqual(20);
    }
  });

  it('tất cả 64 quẻ cổ văn Kinh Dịch đủ Lời Thoán, Đại Tượng, 6 Lời Hào (384 hào), Dụng Cửu/Dụng Lục và khớp mã nhị phân', () => {
    const classicalList = getAllClassicalHexagrams();
    const hexagrams = getAllHexagrams();
    expect(classicalList).toHaveLength(64);

    let totalLines = 0;
    for (let i = 0; i < 64; i += 1) {
      const c = classicalList[i];
      const h = hexagrams[i];

      expect(c.so).toBe(i + 1);
      expect(c.ma).toBe(h.bits.join(''));
      expect(c.ten_han.trim().length).toBeGreaterThanOrEqual(2);

      // Lời Thoán
      expect(c.thoan_tu.han.trim().length).toBeGreaterThanOrEqual(2);
      expect(c.thoan_tu.phien_am.trim().length).toBeGreaterThanOrEqual(4);
      expect(c.thoan_tu.dich.trim().length).toBeGreaterThanOrEqual(10);
      expect(c.thoan_tu.giai_thich.trim().length).toBeGreaterThanOrEqual(25);

      // Lời Đại Tượng
      expect(c.dai_tuong.han.trim().length).toBeGreaterThanOrEqual(4);
      expect(c.dai_tuong.phien_am.trim().length).toBeGreaterThanOrEqual(6);
      expect(c.dai_tuong.dich.trim().length).toBeGreaterThanOrEqual(15);
      expect(c.dai_tuong.giai_thich.trim().length).toBeGreaterThanOrEqual(25);

      // Đủ 6 hào từ 1 đến 6
      expect(c.hao).toHaveLength(6);
      for (let pos = 1; pos <= 6; pos += 1) {
        const line = c.hao[pos - 1];
        expect(line.vi_tri).toBe(pos);
        expect(line.ten.trim().length).toBeGreaterThanOrEqual(4);
        expect(line.han.trim().length).toBeGreaterThanOrEqual(2);
        expect(line.phien_am.trim().length).toBeGreaterThanOrEqual(4);
        expect(line.dich.trim().length).toBeGreaterThanOrEqual(10);
        expect(line.giai_thich.trim().length).toBeGreaterThanOrEqual(20);
        totalLines += 1;
      }
    }

    expect(totalLines).toBe(384);

    // Quẻ 1 Thuần Càn phải có Dụng Cửu; Quẻ 2 Thuần Khôn phải có Dụng Lục
    const can = getClassicalHexagramByNumber(1);
    const khon = getClassicalHexagramByNumber(2);
    expect(can?.dung_cuu?.han).toContain('見群龍無首');
    expect(khon?.dung_luc?.han).toContain('利永貞');
  });

  it('tất cả 12 Con Giáp đủ 6 mục luận giải chuyên sâu, quan hệ Hợp-Xung-Hại và đủ 5 Nạp Âm (60 Hoa Giáp) khớp chính xác bảng can-chi', () => {
    const zodiacs = getAllZodiacs();
    expect(zodiacs).toHaveLength(12);
    const validSlugs = new Set(zodiacs.map((z) => z.slug));

    let napAmTotal = 0;
    for (const z of zodiacs) {
      expect(z.overview.trim().length).toBeGreaterThanOrEqual(80);
      expect(z.temperament.trim().length).toBeGreaterThanOrEqual(80);
      expect(z.careerAndCraft.trim().length).toBeGreaterThanOrEqual(80);
      expect(z.loveAndFamily.trim().length).toBeGreaterThanOrEqual(80);
      expect(z.healthAndWellness.trim().length).toBeGreaterThanOrEqual(80);
      expect(z.harmonyAdvice.trim().length).toBeGreaterThanOrEqual(60);

      expect(z.tamHopSlugs).toHaveLength(2);
      for (const s of z.tamHopSlugs) expect(validSlugs.has(s)).toBe(true);
      expect(validSlugs.has(z.lucHopSlug)).toBe(true);
      expect(validSlugs.has(z.tuongXungSlug)).toBe(true);
      expect(z.tuHanhXungSlugs).toHaveLength(3);
      for (const s of z.tuHanhXungSlugs) expect(validSlugs.has(s)).toBe(true);
      expect(validSlugs.has(z.lucHaiSlug)).toBe(true);

      expect(z.fiveNapAm).toHaveLength(5);
      for (const item of z.fiveNapAm) {
        const expectedNapAm = getNapAmFromCanChi(item.canIndex, z.chiIndex);
        expect(item.napAmName).toBe(expectedNapAm.name);
        expect(item.element).toBe(expectedNapAm.element);
        expect(item.years.length).toBeGreaterThanOrEqual(2);
        expect(item.trait.trim().length).toBeGreaterThanOrEqual(30);
        expect(item.advice.trim().length).toBeGreaterThanOrEqual(25);
        napAmTotal += 1;
      }
    }

    expect(napAmTotal).toBe(60);

    // Kiểm tra đích danh Giáp Thân = Tuyền Trung Thủy
    const than = zodiacs.find((z) => z.slug === 'than');
    const giapThan = than?.fiveNapAm.find((item) => item.canChi === 'Giáp Thân');
    expect(giapThan?.napAmName).toBe('Tuyền Trung Thủy');
    expect(giapThan?.element).toBe('thuy');
  });

  it('đủ 12 tệp ảnh sơn mài WebP cho 12 Con Giáp trong public/images/zodiac/', () => {
    const expectedFiles = [
      'ty.webp',
      'suu.webp',
      'dan.webp',
      'mao.webp',
      'thin.webp',
      'ty-ran.webp',
      'ngo.webp',
      'mui.webp',
      'than.webp',
      'dau.webp',
      'tuat.webp',
      'hoi.webp',
    ];

    for (const fileName of expectedFiles) {
      const fullPath = path.resolve(
        process.cwd(),
        'public',
        'images',
        'zodiac',
        fileName
      );
      expect(fs.existsSync(fullPath), `Thiếu tệp ảnh ${fileName}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(10_000);
    }
  });
});

describe('Kiểm thử tra cứu tuổi cá nhân hóa 12 Con Giáp (ranh giới Tết đầu năm & Cung Phi Bát Trạch)', () => {
  it('xử lý chính xác ngày sinh đầu năm Dương lịch trước mùng 1 Tết: 15/01/2004 thuộc Quý Mùi (Dương Liễu Mộc), KHÔNG phải Giáp Thân', () => {
    const onThanPage = evaluateZodiacBirthLookup({
      date: { year: 2004, month: 1, day: 15 },
      calendar: 'solar',
      gender: 'nam',
      currentPageChiIndex: 8, // Trang Tuổi Thân
    });

    expect(onThanPage.actualChiName).toBe('Mùi');
    expect(onThanPage.actualSlug).toBe('mui');
    expect(onThanPage.yearCanChi).toBe('Quý Mùi');
    expect(onThanPage.napAmName).toBe('Dương Liễu Mộc');
    expect(onThanPage.isEarlyYearBeforeTet).toBe(true);
    expect(onThanPage.matchesCurrentPage).toBe(false);

    const onMuiPage = evaluateZodiacBirthLookup({
      date: { year: 2004, month: 1, day: 15 },
      calendar: 'solar',
      gender: 'nam',
      currentPageChiIndex: 7, // Trang Tuổi Mùi
    });
    expect(onMuiPage.matchesCurrentPage).toBe(true);
  });

  it('xử lý chính xác đúng ngày mùng 1 Tết Giáp Thân (22/01/2004): thuộc Giáp Thân (Tuyền Trung Thủy)', () => {
    const profile = evaluateZodiacBirthLookup({
      date: { year: 2004, month: 1, day: 22 },
      calendar: 'solar',
      gender: 'nam',
      currentPageChiIndex: 8, // Thân
    });

    expect(profile.actualChiName).toBe('Thân');
    expect(profile.actualSlug).toBe('than');
    expect(profile.yearCanChi).toBe('Giáp Thân');
    expect(profile.napAmName).toBe('Tuyền Trung Thủy');
    expect(profile.napAmElement).toBe('thuy');
    expect(profile.isEarlyYearBeforeTet).toBe(false);
    expect(profile.matchesCurrentPage).toBe(true);
    expect(profile.cungPhi.cungName).toBe('Khôn');
    expect(profile.cungPhi.group).toBe('Tây Tứ Mệnh');
  });

  it('xử lý chính xác ranh giới giao thừa năm 2000: 04/02/2000 (Kỷ Mão) vs 05/02/2000 (Canh Thìn)', () => {
    const eve = evaluateZodiacBirthLookup({
      date: { year: 2000, month: 2, day: 4 },
      calendar: 'solar',
      gender: 'nu',
      currentPageChiIndex: 4, // Trang Tuổi Thìn
    });
    expect(eve.yearCanChi).toBe('Kỷ Mão');
    expect(eve.actualChiName).toBe('Mão');
    expect(eve.napAmName).toBe('Thành Đầu Thổ');
    expect(eve.isEarlyYearBeforeTet).toBe(true);
    expect(eve.matchesCurrentPage).toBe(false);

    const tetDay = evaluateZodiacBirthLookup({
      date: { year: 2000, month: 2, day: 5 },
      calendar: 'solar',
      gender: 'nu',
      currentPageChiIndex: 4, // Trang Tuổi Thìn
    });
    expect(tetDay.yearCanChi).toBe('Canh Thìn');
    expect(tetDay.actualChiName).toBe('Thìn');
    expect(tetDay.napAmName).toBe('Bạch Lạp Kim');
    expect(tetDay.isEarlyYearBeforeTet).toBe(false);
    expect(tetDay.matchesCurrentPage).toBe(true);
  });

  it('tính chuẩn Cung Phi Bát Trạch cho cả Nam và Nữ qua các năm chuẩn (gồm quy đổi số 5 -> Khôn/Cấn)', () => {
    expect(computeCungPhiBatTrach(1984, 'nam').cungName).toBe('Đoài');
    expect(computeCungPhiBatTrach(1984, 'nu').cungName).toBe('Cấn');
    expect(computeCungPhiBatTrach(1990, 'nam').cungName).toBe('Khảm');
    expect(computeCungPhiBatTrach(1990, 'nu').cungName).toBe('Cấn');
    expect(computeCungPhiBatTrach(1995, 'nam').cungName).toBe('Khôn'); // s=6 -> 11-6=5 -> Khôn
    expect(computeCungPhiBatTrach(1995, 'nu').cungName).toBe('Khảm');
    expect(computeCungPhiBatTrach(1996, 'nam').cungName).toBe('Tốn');
    expect(computeCungPhiBatTrach(1996, 'nu').cungName).toBe('Khôn');
    expect(computeCungPhiBatTrach(2000, 'nam').cungName).toBe('Ly');
    expect(computeCungPhiBatTrach(2000, 'nu').cungName).toBe('Càn');
    expect(computeCungPhiBatTrach(2004, 'nam').cungName).toBe('Khôn'); // s=6 -> 5 -> Khôn
    expect(computeCungPhiBatTrach(2004, 'nu').cungName).toBe('Khảm');
  });
});

describe('Kiểm thử Quy tắc chọn lời giải Chu Hy (0–6 hào động) & API /api/kinh-dich', () => {
  const can = getClassicalHexagramByNumber(1)!;
  const khon = getClassicalHexagramByNumber(2)!;
  const lu = getClassicalHexagramByNumber(56)!;
  const tiet = getClassicalHexagramByNumber(60)!;

  it('0 hào động -> chọn Lời Thoán Quẻ Chủ', () => {
    const res = selectChuHyReading({
      primary: lu,
      changed: null,
      movingPositions: [],
    });
    expect(res.movingCount).toBe(0);
    expect(res.quotes).toHaveLength(1);
    expect(res.quotes[0].role).toBe('chinh');
    expect(res.quotes[0].sourceHexagram).toBe('que-chu');
    expect(res.quotes[0].text.han).toBe(lu.thoan_tu.han);
  });

  it('1 hào động -> chọn Lời Hào động của Quẻ Chủ', () => {
    const res = selectChuHyReading({
      primary: lu,
      changed: tiet,
      movingPositions: [3],
    });
    expect(res.movingCount).toBe(1);
    expect(res.quotes).toHaveLength(1);
    expect(res.quotes[0].text.han).toBe(lu.hao[2].han);
  });

  it('2 hào động -> chọn cả 2 hào động ở Quẻ Chủ, hào TRÊN làm chính', () => {
    const res = selectChuHyReading({
      primary: lu,
      changed: tiet,
      movingPositions: [2, 5],
    });
    expect(res.movingCount).toBe(2);
    expect(res.quotes).toHaveLength(2);
    expect(res.quotes[0].role).toBe('chinh');
    expect(res.quotes[0].text.han).toBe(lu.hao[4].han); // Hào 5 (trên)
    expect(res.quotes[1].role).toBe('phu');
    expect(res.quotes[1].text.han).toBe(lu.hao[1].han); // Hào 2 (dưới)
  });

  it('3 hào động -> chọn Thoán Từ Quẻ Chủ (chính) và Thoán Từ Quẻ Biến (phụ)', () => {
    const res = selectChuHyReading({
      primary: lu,
      changed: tiet,
      movingPositions: [1, 3, 5],
    });
    expect(res.movingCount).toBe(3);
    expect(res.quotes).toHaveLength(2);
    expect(res.quotes[0].role).toBe('chinh');
    expect(res.quotes[0].sourceHexagram).toBe('que-chu');
    expect(res.quotes[0].text.han).toBe(lu.thoan_tu.han);
    expect(res.quotes[1].role).toBe('phu');
    expect(res.quotes[1].sourceHexagram).toBe('que-bien');
    expect(res.quotes[1].text.han).toBe(tiet.thoan_tu.han);
  });

  it('4 hào động -> chọn 2 hào TĨNH ở Quẻ Biến, hào DƯỚI làm chính', () => {
    const res = selectChuHyReading({
      primary: lu,
      changed: tiet,
      movingPositions: [1, 3, 4, 6], // tĩnh là 2 và 5
    });
    expect(res.movingCount).toBe(4);
    expect(res.quotes).toHaveLength(2);
    expect(res.quotes[0].role).toBe('chinh');
    expect(res.quotes[0].sourceHexagram).toBe('que-bien');
    expect(res.quotes[0].text.han).toBe(tiet.hao[1].han); // Hào 2 (dưới)
    expect(res.quotes[1].role).toBe('phu');
    expect(res.quotes[1].text.han).toBe(tiet.hao[4].han); // Hào 5 (trên)
  });

  it('5 hào động -> chọn 1 hào TĨNH duy nhất ở Quẻ Biến', () => {
    const res = selectChuHyReading({
      primary: lu,
      changed: tiet,
      movingPositions: [1, 2, 3, 5, 6], // tĩnh duy nhất là 4
    });
    expect(res.movingCount).toBe(5);
    expect(res.quotes).toHaveLength(1);
    expect(res.quotes[0].role).toBe('chinh');
    expect(res.quotes[0].sourceHexagram).toBe('que-bien');
    expect(res.quotes[0].text.han).toBe(tiet.hao[3].han); // Hào 4
  });

  it('6 hào động -> Thuần Càn dùng Dụng Cửu, Thuần Khôn dùng Dụng Lục, quẻ khác dùng Thoán Từ Quẻ Biến', () => {
    const allMoving: ReadonlyArray<1 | 2 | 3 | 4 | 5 | 6> = [1, 2, 3, 4, 5, 6];

    const canRes = selectChuHyReading({
      primary: can,
      changed: khon,
      movingPositions: allMoving,
    });
    expect(canRes.quotes[0].heading).toContain('Dụng Cửu');
    expect(canRes.quotes[0].text.han).toBe(can.dung_cuu?.han);

    const khonRes = selectChuHyReading({
      primary: khon,
      changed: can,
      movingPositions: allMoving,
    });
    expect(khonRes.quotes[0].heading).toContain('Dụng Lục');
    expect(khonRes.quotes[0].text.han).toBe(khon.dung_luc?.han);

    const otherRes = selectChuHyReading({
      primary: lu,
      changed: tiet,
      movingPositions: allMoving,
    });
    expect(otherRes.quotes[0].role).toBe('chinh');
    expect(otherRes.quotes[0].sourceHexagram).toBe('que-bien');
    expect(otherRes.quotes[0].text.han).toBe(tiet.thoan_tu.han);
  });

  it('API /api/kinh-dich trả 200 cho quẻ hợp lệ kèm X-Robots-Tag: noindex và 400 cho đầu vào sai', async () => {
    const okRes = await getKinhDichApi(
      new Request('http://localhost:3000/api/kinh-dich?numbers=1,56')
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get('X-Robots-Tag')).toBe('noindex');
    const okBody = (await okRes.json()) as {
      hexagrams: Record<string, { so: number; ten: string }>;
    };
    expect(okBody.hexagrams['1'].so).toBe(1);
    expect(okBody.hexagrams['56'].so).toBe(56);

    const badRes = await getKinhDichApi(
      new Request('http://localhost:3000/api/kinh-dich?numbers=99')
    );
    expect(badRes.status).toBe(400);
  });

  it('chonLoiGiai trả đúng hào nên đọc (primaryLinePosition & primarySource) theo quy tắc Chu Hy', () => {
    const quiet = chonLoiGiai({ primary: can, changed: null, movingPositions: [] });
    expect(quiet.primaryLinePosition).toBeNull();
    expect(quiet.primarySource).toBe('que-chu');

    const twoMoving = chonLoiGiai({ primary: lu, changed: tiet, movingPositions: [2, 4] });
    expect(twoMoving.primaryLinePosition).toBe(4);
    expect(twoMoving.primarySource).toBe('que-chu');

    const fourMoving = chonLoiGiai({
      primary: lu,
      changed: tiet,
      movingPositions: [1, 2, 5, 6],
    });
    expect(fourMoving.primaryLinePosition).toBe(3);
    expect(fourMoving.primarySource).toBe('que-bien');
  });
});
