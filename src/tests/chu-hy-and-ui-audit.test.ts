import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  chonLoiGiai,
  type ClassicalHexagramEntry,
} from '@/lib/engines/chu-hy-rule';
import { evaluateHexagramCode } from '@/lib/engines/bat-quai-engine';

function makeMockHexagram(
  so: number,
  ten: string,
  withDungCuu = false,
  withDungLuc = false
): ClassicalHexagramEntry {
  const mk = (tag: string) => ({
    han: `${ten}${tag}`,
    phien_am: `${ten} ${tag}`,
    dich: `Dịch ${ten} ${tag}`,
    giai_thich: `Giải thích ${ten} ${tag}`,
  });

  return {
    so,
    ten,
    ten_han: ten,
    thuong_quai: 'Càn',
    ha_quai: 'Khôn',
    ma: '111111',
    tom_tat: `Tóm tắt ${ten}`,
    giaiNghiaDoiThuong: `Đời thường ${ten}`,
    nenLam: ['Nên 1'],
    khongNenLam: ['Tránh 1'],
    khiaCanh: {
      congViec: 'Công việc',
      taiChinh: 'Tài chính',
      tinhCam: 'Tình cảm',
      sucKhoe: 'Sức khỏe',
    },
    thoan_tu: mk('Thoán'),
    dai_tuong: mk('Đại Tượng'),
    hao: ([1, 2, 3, 4, 5, 6] as const).map((vi_tri) => ({
      vi_tri,
      ten: `Hào ${vi_tri}`,
      ...mk(`Hào ${vi_tri}`),
    })),
    ...(withDungCuu ? { dung_cuu: mk('Dụng Cửu') } : {}),
    ...(withDungLuc ? { dung_luc: mk('Dụng Lục') } : {}),
  };
}

describe('Quy tắc Chu Hy (chonLoiGiai: 0–6 hào động) & Dựng quẻ từ mã 6 hào', () => {
  const canHex = makeMockHexagram(1, 'Thuần Càn', true, false);
  const khonHex = makeMockHexagram(2, 'Thuần Khôn', false, true);
  const ichHex = makeMockHexagram(42, 'Phong Lôi Ích');
  const tiemHex = makeMockHexagram(53, 'Phong Sơn Tiệm');

  it('0 hào động: lấy Lời Thoán Quẻ Chủ, không đánh dấu hào chính', () => {
    const res = chonLoiGiai({
      primary: ichHex,
      changed: null,
      movingPositions: [],
    });
    expect(res.selection.movingCount).toBe(0);
    expect(res.primaryLinePosition).toBeNull();
    expect(res.primarySource).toBe('que-chu');
    expect(res.selection.quotes[0].sourceHexagram).toBe('que-chu');
  });

  it('1 hào động: lấy đúng hào động đó ở Quẻ Chủ', () => {
    const res = chonLoiGiai({
      primary: ichHex,
      changed: tiemHex,
      movingPositions: [3],
    });
    expect(res.selection.movingCount).toBe(1);
    expect(res.primaryLinePosition).toBe(3);
    expect(res.primarySource).toBe('que-chu');
  });

  it('2 hào động: lấy hào Ở TRÊN làm chính ở Quẻ Chủ', () => {
    const res = chonLoiGiai({
      primary: ichHex,
      changed: tiemHex,
      movingPositions: [5, 2],
    });
    expect(res.selection.movingCount).toBe(2);
    expect(res.primaryLinePosition).toBe(5);
    expect(res.primarySource).toBe('que-chu');
    expect(res.selection.quotes).toHaveLength(2);
  });

  it('3 hào động: lấy Thoán Từ Quẻ Chủ làm chính, Quẻ Biến làm phụ', () => {
    const res = chonLoiGiai({
      primary: ichHex,
      changed: tiemHex,
      movingPositions: [1, 3, 5],
    });
    expect(res.selection.movingCount).toBe(3);
    expect(res.primaryLinePosition).toBeNull();
    expect(res.primarySource).toBe('que-chu');
    expect(res.selection.quotes[0].sourceHexagram).toBe('que-chu');
    expect(res.selection.quotes[1].sourceHexagram).toBe('que-bien');
  });

  it('4 hào động: lấy hào TĨNH Ở DƯỚI làm chính ở Quẻ Biến', () => {
    const res = chonLoiGiai({
      primary: ichHex,
      changed: tiemHex,
      movingPositions: [1, 3, 4, 6], // 2 hào tĩnh: 2 và 5 -> dưới là 2
    });
    expect(res.selection.movingCount).toBe(4);
    expect(res.primaryLinePosition).toBe(2);
    expect(res.primarySource).toBe('que-bien');
  });

  it('5 hào động: lấy hào TĨNH duy nhất ở Quẻ Biến', () => {
    const res = chonLoiGiai({
      primary: ichHex,
      changed: tiemHex,
      movingPositions: [1, 2, 3, 5, 6], // tĩnh duy nhất: 4
    });
    expect(res.selection.movingCount).toBe(5);
    expect(res.primaryLinePosition).toBe(4);
    expect(res.primarySource).toBe('que-bien');
  });

  it('6 hào động: Thuần Càn dùng Dụng Cửu, Thuần Khôn dùng Dụng Lục, quẻ khác dùng Thoán Quẻ Biến', () => {
    const resCan = chonLoiGiai({
      primary: canHex,
      changed: khonHex,
      movingPositions: [1, 2, 3, 4, 5, 6],
    });
    expect(resCan.selection.movingCount).toBe(6);
    expect(resCan.selection.quotes[0].heading).toContain('Dụng Cửu');

    const resKhon = chonLoiGiai({
      primary: khonHex,
      changed: canHex,
      movingPositions: [1, 2, 3, 4, 5, 6],
    });
    expect(resKhon.selection.quotes[0].heading).toContain('Dụng Lục');

    const resOther = chonLoiGiai({
      primary: ichHex,
      changed: tiemHex,
      movingPositions: [1, 2, 3, 4, 5, 6],
    });
    expect(resOther.primarySource).toBe('que-bien');
    expect(resOther.selection.quotes[0].sourceHexagram).toBe('que-bien');
  });

  it('evaluateHexagramCode dựng chuẩn Quẻ 42 Phong Lôi Ích (986877 -> Quẻ Biến 53 Phong Sơn Tiệm) và báo lỗi mã sai', () => {
    const detail = evaluateHexagramCode('986877');
    expect(detail.primary.number).toBe(42);
    expect(detail.movingPositions).toEqual([1, 3]);
    expect(detail.changed?.number).toBe(53);

    const staticDetail = evaluateHexagramCode('777777');
    expect(staticDetail.primary.number).toBe(1);
    expect(staticDetail.movingPositions).toEqual([]);
    expect(staticDetail.changed).toBeNull();

    expect(() => evaluateHexagramCode('123456')).toThrow();
    expect(() => evaluateHexagramCode('789')).toThrow();
  });
});

describe('Kiểm toán Design Tokens, Bộ UI & Ngân sách ảnh (Giai đoạn 1–5)', () => {
  it('globals.css khai báo đủ token radius, shadow, z-index, fluid clamp typography và motion', () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/globals.css'),
      'utf8'
    );
    for (const token of [
      '--radius-sm:',
      '--radius-md:',
      '--radius-lg:',
      '--radius-xl:',
      '--shadow-sm:',
      '--shadow-md:',
      '--shadow-lg:',
      '--z-bg:',
      '--z-header:',
      '--z-modal:',
      '--z-toast:',
      '--text-display:',
      '--text-h1:',
      '--text-body:',
      '--duration-fast:',
      '--duration-base:',
      '--duration-slow:',
      '--ease-standard:',
      '::selection',
      'scroll-behavior: smooth',
    ]) {
      expect(css).toContain(token);
    }
  });

  it('Ngân sách ảnh đạt chuẩn: Hero desktop < 1MB, Hero mobile < 300KB, mỗi họa tiết < 100KB', () => {
    const imgSize = (name: string) =>
      fs.statSync(path.resolve(process.cwd(), 'public/images', name)).size;

    const heroDesktopTotal =
      imgSize('hero-1-troi.webp') +
      imgSize('hero-2-nui-xa.webp') +
      imgSize('hero-3-nui-giua.webp') +
      imgSize('hero-4-can-canh.webp') +
      imgSize('hero-5-may.webp');

    expect(heroDesktopTotal).toBeLessThan(1024 * 1024);
    expect(imgSize('hero-mobile.webp')).toBeLessThan(300 * 1024);

    for (const tex of [
      'giay-toi.webp',
      'giay-sang.webp',
      'cuon-truc.webp',
      'hoang-phu.webp',
      'ngoc-bai-ngang.webp',
      'tuong-van.webp',
      'net-muc.webp',
      'mep-giay.webp',
    ]) {
      expect(imgSize(tex), `${tex} phải dưới 100KB`).toBeLessThan(100 * 1024);
    }
  });
});
