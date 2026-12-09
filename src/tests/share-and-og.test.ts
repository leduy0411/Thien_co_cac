import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  TOOL_SHARE_META,
  buildSharePreviewSummary,
  isShareToolId,
} from '@/lib/share';
import { GET as ogGet } from '@/app/og/route';

describe('Chia sẻ & Ảnh OG Phương Đông (/og, /chia-se/[tool])', () => {
  it('tệp font TTF hỗ trợ tiếng Việt đã tồn tại trong src/assets/fonts/', () => {
    const regularPath = path.resolve(
      process.cwd(),
      'src/assets/fonts/BeVietnamPro-Regular.ttf'
    );
    const boldPath = path.resolve(
      process.cwd(),
      'src/assets/fonts/BeVietnamPro-Bold.ttf'
    );
    expect(fs.existsSync(regularPath)).toBe(true);
    expect(fs.existsSync(boldPath)).toBe(true);
  });

  it('chỉ in kết quả (Can Chi, Mệnh, Cục, Quẻ), tuyệt đối KHÔNG in ngày sinh lên summary OG', () => {
    const tuVi = buildSharePreviewSummary({
      tool: 'tu-vi',
      d: '2000-02-05',
      c: 's',
      t: '1000',
      g: 'nam',
    });
    expect(tuVi.valid).toBe(true);
    expect(tuVi.headline).toContain('Canh Thìn');
    expect(tuVi.headline).not.toContain('2000-02-05');
    expect(tuVi.subtitle).not.toContain('2000-02-05');
    expect(tuVi.headline).not.toContain('5/2/2000');

    const batTu = buildSharePreviewSummary({
      tool: 'bat-tu',
      d: '2024-02-04',
      c: 's',
      t: '1600',
    });
    expect(batTu.valid).toBe(true);
    expect(batTu.headline).not.toContain('2024-02-04');
    expect(batTu.subtitle).not.toContain('2024-02-04');

    const lich = buildSharePreviewSummary({
      tool: 'lich-van-nien',
      d: '2026-02-17',
      c: 's',
    });
    expect(lich.valid).toBe(true);
    expect(lich.headline).not.toContain('2026-02-17');

    const que = buildSharePreviewSummary({
      tool: 'gieo-que',
      q: '777888',
    });
    expect(que.valid).toBe(true);
    expect(que.headline).toContain('Địa Thiên Thái');
  });

  it('trả về ảnh mặc định (valid: false) khi tool hoặc tham số sai định dạng (bao gồm tool Phương Tây cũ), không crash', () => {
    expect(isShareToolId('tu-vi')).toBe(true);
    expect(isShareToolId('ban-do-sao')).toBe(false);
    expect(isShareToolId('hacked-tool')).toBe(false);

    const invalidTool = buildSharePreviewSummary({ tool: 'ban-do-sao' });
    expect(invalidTool.valid).toBe(false);
    expect(invalidTool.headline).toContain('Thiên Cơ Các');

    const invalidDate = buildSharePreviewSummary({
      tool: 'tu-vi',
      d: '1850-01-01',
    });
    expect(invalidDate.valid).toBe(false);
  });

  it('route /og trả về image/png với Cache-Control và X-Robots-Tag: noindex', async () => {
    const req = new Request(
      'https://thiencocac.example.com/og?tool=tu-vi&d=2000-02-05&c=s&t=1000&g=nam'
    );
    const res = await ogGet(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/png');
    expect(res.headers.get('cache-control')).toBe(
      'public, s-maxage=86400, stale-while-revalidate=604800'
    );
    expect(res.headers.get('x-robots-tag')).toBe('noindex');

    const buf = await res.arrayBuffer();
    expect(buf.byteLength).toBeGreaterThan(5000);
  });

  it('ánh xạ canonical của từng tool chia sẻ về đúng trang công cụ Phương Đông đích', () => {
    expect(TOOL_SHARE_META['tu-vi'].toolPath).toBe('/phuong-dong/tu-vi');
    expect(TOOL_SHARE_META['bat-tu'].toolPath).toBe('/phuong-dong/bat-tu');
    expect(TOOL_SHARE_META['gieo-que'].toolPath).toBe('/phuong-dong/gieo-que');
    expect(TOOL_SHARE_META['lich-van-nien'].toolPath).toBe(
      '/phuong-dong/lich-van-nien'
    );
  });
});
