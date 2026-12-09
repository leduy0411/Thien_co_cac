'use client';

import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import QRCode from 'qrcode';
import { Download, Share2, X } from 'lucide-react';
import { EAST_THEME_PALETTE } from '@/lib/theme-tokens';

export interface ShareCard9x16Props {
  realm?: 'east';
  badge: string;
  headline: string;
  subtitle: string;
  highlights: ReadonlyArray<{ label: string; value: string }>;
  sharePath: string;
  fileName?: string;
  buttonClassName?: string;
}

export function ShareCard9x16Button({
  badge,
  headline,
  subtitle,
  highlights,
  sharePath,
  fileName = 'thien-co-cac-9x16.png',
  buttonClassName = '',
}: ShareCard9x16Props) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [generating, setGenerating] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [previewPng, setPreviewPng] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [displayHost, setDisplayHost] = useState<string>('thiencocac');

  const palette = EAST_THEME_PALETTE;
  const shortDisplayUrl = `${displayHost}${sharePath.split('?')[0]}`;

  const handleGenerateAndShare = async () => {
    if (!cardRef.current) return;
    setGenerating(true);
    setStatusError(null);

    try {
      const origin =
        typeof window !== 'undefined' ? window.location.origin : '';
      if (typeof window !== 'undefined' && window.location.host) {
        setDisplayHost(window.location.host);
      }
      const fullShareUrl = origin ? `${origin}${sharePath}` : sharePath;
      const qr = await QRCode.toDataURL(fullShareUrl, {
        width: 200,
        margin: 1,
        color: {
          dark: palette.inkOnSurface,
          light: palette.surfaceText,
        },
      });
      setQrDataUrl(qr);

      // Chờ font & ảnh QR vừa gắn vào DOM sẵn sàng
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      await new Promise((resolve) => window.setTimeout(resolve, 80));

      const options = {
        pixelRatio: 1,
        width: 1080,
        height: 1920,
        cacheBust: true,
        backgroundColor: palette.bg,
      };

      let pngDataUrl = await toPng(cardRef.current, options);
      // Thử lại 1 lần nếu Safari trả về ảnh rỗng / quá ngắn ở lần kết xuất đầu
      if (!pngDataUrl || pngDataUrl.length < 5000) {
        await new Promise((resolve) => window.setTimeout(resolve, 140));
        pngDataUrl = await toPng(cardRef.current, options);
      }

      if (!pngDataUrl || pngDataUrl.length < 5000) {
        throw new Error('Không thể kết xuất thẻ ảnh trên trình duyệt này.');
      }

      // Ưu tiên Web Share API với tệp ảnh nếu trình duyệt hỗ trợ
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          const resp = await fetch(pngDataUrl);
          const blob = await resp.blob();
          const file = new File([blob], fileName, { type: 'image/png' });
          if (
            typeof navigator.canShare === 'function' &&
            navigator.canShare({ files: [file] })
          ) {
            await navigator.share({
              files: [file],
              title: headline,
              text: `${headline} — Thiên Cơ Các`,
            });
            setGenerating(false);
            return;
          }
        } catch (shareErr) {
          // Nếu người dùng tự hủy hộp thoại share thì dừng nhẹ, không báo lỗi; ngược lại rơi về modal dự phòng
          if (shareErr instanceof DOMException && shareErr.name === 'AbortError') {
            setGenerating(false);
            return;
          }
        }
      }

      // Dự phòng: mở modal hiện <img> kèm hướng dẫn "Nhấn giữ vào ảnh để lưu" + nút tải
      setPreviewPng(pngDataUrl);
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? err.message
          : 'Không tạo được thẻ ảnh 9:16 lúc này.'
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleGenerateAndShare}
        disabled={generating}
        className={`touch-target inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-metal bg-accent-secondary text-on-accent-secondary text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-55 ${buttonClassName}`}
      >
        <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{generating ? 'Đang tạo thẻ 9:16...' : 'Xuất thẻ 9:16'}</span>
      </button>

      {statusError ? (
        <span role="alert" className="text-xs text-accent-text">
          {statusError}
        </span>
      ) : null}

      {/* Khung 1080x1920 render ẩn ngoài màn hình (KHÔNG dùng display: none, KHÔNG backdrop-filter, KHÔNG 3D) */}
      <div
        ref={cardRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          width: '1080px',
          height: '1920px',
          backgroundColor: palette.bg,
          color: palette.surfaceText,
          padding: '84px 76px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-be-vietnam), system-ui, sans-serif',
          border: `10px solid ${palette.metal}`,
          boxSizing: 'border-box',
        }}
      >
        {/* Nền SVG họa tiết cổ phong phẳng */}
        <svg
          viewBox="0 0 1080 1920"
          fill="none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '1080px',
            height: '1920px',
            pointerEvents: 'none',
          }}
        >
          <rect
            x="28"
            y="28"
            width="1024"
            height="1864"
            stroke={palette.metal}
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          <circle
            cx="540"
            cy="960"
            r="390"
            stroke={palette.metal}
            strokeOpacity="0.14"
            strokeWidth="2"
          />
          <circle
            cx="540"
            cy="960"
            r="310"
            stroke={palette.metal}
            strokeOpacity="0.12"
            strokeWidth="1.5"
            strokeDasharray="8 10"
          />
        </svg>

        {/* Đầu thẻ */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: `2px solid ${palette.metal}`,
            paddingBottom: '36px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <img
              src="/images/logo-ngang.webp"
              alt=""
              width={76}
              height={76}
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '14px',
                border: '1px solid rgba(111, 211, 193, 0.45)',
                boxShadow: '0 0 18px rgba(227, 199, 122, 0.25)',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span
                style={{
                  fontSize: '30px',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  color: palette.metal,
                }}
              >
                THIÊN CƠ CÁC
              </span>
              <span style={{ fontSize: '24px', color: palette.textMuted }}>
                ĐÔNG PHƯƠNG HUYỀN HỌC
              </span>
            </div>
          </div>

          <span
            style={{
              backgroundColor: palette.accentPrimary,
              color: palette.onAccentPrimary,
              border: `2px solid ${palette.metal}`,
              padding: '14px 28px',
              borderRadius: '8px',
              fontSize: '24px',
              fontWeight: 700,
            }}
          >
            {badge}
          </span>
        </div>

        {/* Nội dung chính */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: '44px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2
              style={{
                fontFamily: 'var(--font-cormorant), Georgia, serif',
                fontSize: '76px',
                fontWeight: 700,
                lineHeight: 1.16,
                margin: 0,
                color: palette.surfaceText,
              }}
            >
              {headline}
            </h2>
            <p
              style={{
                fontSize: '34px',
                lineHeight: 1.45,
                margin: 0,
                color: palette.textMuted,
              }}
            >
              {subtitle}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '22px',
              backgroundColor: palette.bgElevated,
              border: `2px solid ${palette.metal}`,
              borderRadius: '10px',
              padding: '38px 42px',
            }}
          >
            {highlights.slice(0, 4).map((item) => (
              <div
                key={item.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: `1px solid ${palette.metal}44`,
                  paddingBottom: '16px',
                }}
              >
                <span style={{ fontSize: '28px', color: palette.textMuted }}>
                  {item.label}
                </span>
                <span
                  style={{
                    fontSize: '32px',
                    fontWeight: 700,
                    color: palette.surfaceText,
                  }}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Chân thẻ: URL ngắn + Mã QR */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: `2px solid ${palette.metal}`,
            paddingTop: '36px',
            gap: '28px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '26px', fontWeight: 700, color: palette.metal }}>
              {shortDisplayUrl}
            </span>
            <span style={{ fontSize: '22px', color: palette.textMuted }}>
              Quét mã QR để xem lại lá số / quẻ chi tiết
            </span>
            <span style={{ fontSize: '20px', color: palette.textMuted }}>
              Nội dung mang tính giải trí, tham khảo.
            </span>
          </div>

          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt="Mã QR liên kết chia sẻ"
              width={180}
              height={180}
              style={{
                borderRadius: '8px',
                border: `4px solid ${palette.metal}`,
                backgroundColor: palette.surfaceText,
              }}
            />
          ) : null}
        </div>
      </div>

      {/* Modal dự phòng cho Safari iOS & trình duyệt trong Zalo/Facebook/TikTok */}
      {previewPng ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Lưu thẻ ảnh chia sẻ 9:16"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded border border-metal bg-bg-elevated p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-xl font-bold text-surface-text">
                  Thẻ Ảnh Chia Sẻ 9:16
                </h3>
                <p className="text-xs text-metal font-medium">
                  Nhấn giữ vào ảnh để lưu (trên Safari iOS, Zalo, Facebook, TikTok)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPng(null)}
                aria-label="Đóng hộp thoại lưu ảnh"
                className="touch-target inline-flex items-center justify-center rounded border border-metal/50 bg-bg text-surface-text cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[62dvh] overflow-y-auto rounded border border-metal/40 bg-bg p-2 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewPng}
                alt="Thẻ ảnh chia sẻ 9:16 Thiên Cơ Các"
                className="w-full max-w-[280px] h-auto rounded"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <a
                href={previewPng}
                download={fileName}
                className="touch-target inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-metal bg-accent-primary text-on-accent-primary text-xs sm:text-sm font-medium"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Tải ảnh PNG</span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewPng(null)}
                className="touch-target px-4 py-2 rounded border border-metal/50 bg-bg text-xs sm:text-sm text-surface-text cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
