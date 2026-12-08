import fs from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { buildSharePreviewSummary } from '@/lib/share';
import { THEME_TOKENS } from '@/lib/theme-tokens';

async function loadOgFonts(): Promise<
  Array<{ name: string; data: ArrayBuffer; weight: 400 | 700; style: 'normal' }>
> {
  const fontsDir = path.resolve(process.cwd(), 'src/assets/fonts');
  const [regularBuf, boldBuf] = await Promise.all([
    fs.readFile(path.join(fontsDir, 'BeVietnamPro-Regular.ttf')),
    fs.readFile(path.join(fontsDir, 'BeVietnamPro-Bold.ttf')),
  ]);

  const toArrayBuffer = (buf: Buffer): ArrayBuffer =>
    buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;

  return [
    {
      name: 'Be Vietnam Pro',
      data: toArrayBuffer(regularBuf),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Be Vietnam Pro',
      data: toArrayBuffer(boldBuf),
      weight: 700,
      style: 'normal',
    },
  ];
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const queryRecord: Record<string, string> = {};
  for (const [k, v] of searchParams.entries()) {
    if (!(k in queryRecord)) {
      queryRecord[k] = v;
    }
  }

  const summary = buildSharePreviewSummary(queryRecord);
  const palette = THEME_TOKENS[summary.realm];
  const fonts = await loadOgFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: palette.bg,
          color: palette.surfaceText,
          padding: '48px 56px',
          fontFamily: 'Be Vietnam Pro',
          border: `6px solid ${palette.metal}`,
        }}
      >
        {/* Đầu thẻ: Tên thư các + Nhãn chuyên mục */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: `2px solid ${palette.metal}`,
            paddingBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontSize: '20px',
                color: palette.metal,
                fontWeight: 700,
                letterSpacing: '0.14em',
              }}
            >
              THIÊN CƠ CÁC
            </span>
            <span
              style={{
                fontSize: '18px',
                color: palette.textMuted,
                marginTop: '4px',
              }}
            >
              {summary.toolName}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: palette.accentPrimary,
              color: palette.onAccentPrimary,
              padding: '10px 20px',
              borderRadius: '6px',
              border: `2px solid ${palette.metal}`,
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            {summary.badgeText}
          </div>
        </div>

        {/* Giữa thẻ: Kết quả luận giải (không chứa ngày sinh) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '18px',
            paddingTop: '12px',
            paddingBottom: '12px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: '50px',
              fontWeight: 700,
              color: palette.surfaceText,
              lineHeight: 1.2,
            }}
          >
            {summary.headline}
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: '26px',
              color: palette.textMuted,
              lineHeight: 1.4,
            }}
          >
            {summary.subtitle}
          </div>
        </div>

        {/* Chân thẻ: Tuyên bố tham khảo */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: `1px solid ${palette.metal}`,
            paddingTop: '18px',
            fontSize: '18px',
            color: palette.textMuted,
          }}
        >
          <span style={{ display: 'flex' }}>
            Huyền học Đông – Tây · Tính toán trực tiếp trên trình duyệt
          </span>
          <span style={{ display: 'flex', color: palette.metal }}>
            Nội dung mang tính giải trí, tham khảo
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts,
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
        'X-Robots-Tag': 'noindex',
      },
    }
  );
}
