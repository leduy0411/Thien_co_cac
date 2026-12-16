'use client';

import React, { useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import QRCode from 'qrcode';
import { Download, Share2, X } from 'lucide-react';
import { EAST_THEME_PALETTE } from '@/lib/theme-tokens';

function resolveInitialSiteHost(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      return new URL(normalized).host || 'thiencocac.vn';
    } catch {
      return raw.replace(/^https?:\/\//i, '').replace(/\/.*$/, '') || 'thiencocac.vn';
    }
  }
  return 'thiencocac.vn';
}

const DEFAULT_SITE_HOST = resolveInitialSiteHost();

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
  const [displayHost, setDisplayHost] = useState<string>(DEFAULT_SITE_HOST);

  // Chỉ đồng bộ tên miền thực tế sau khi component đã gắn trên trình duyệt để tránh lệch hydration
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.host) return;
    const host = window.location.host;
    const raf = window.requestAnimationFrame(() => {
      setDisplayHost(host);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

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
        className={`tcc-seg-btn tcc-seg-btn-active touch-target inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm cursor-pointer disabled:opacity-55 ${buttonClassName}`}
      >
        <Share2 className="w-4 h-4 shrink-0 text-jade" aria-hidden="true" />
        <span>{generating ? 'Đang tạo thẻ 9:16...' : 'Xuất thẻ 9:16'}</span>
      </button>

      {statusError ? (
        <span role="alert" className="text-xs text-cinnabar-text">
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
          backgroundColor: '#070C16',
          backgroundImage:
            'radial-gradient(circle at 50% 18%, rgba(111, 211, 193, 0.14) 0%, rgba(18, 27, 42, 0.45) 42%, rgba(7, 12, 22, 0) 76%), linear-gradient(180deg, #060A13 0%, #0E1829 48%, #070C15 100%)',
          color: palette.surfaceText,
          padding: '96px 84px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-be-vietnam), system-ui, sans-serif',
          boxSizing: 'border-box',
        }}
      >
        {/* Nền SVG họa tiết Dạ Tiên Giới: khung kép mảnh ngọc lam + kim quang & vòng tinh bàn */}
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
          {/* Khung viền kép mảnh */}
          <rect
            x="32"
            y="32"
            width="1016"
            height="1856"
            rx="16"
            stroke="#6FD3C1"
            strokeOpacity="0.38"
            strokeWidth="2"
          />
          <rect
            x="48"
            y="48"
            width="984"
            height="1824"
            rx="10"
            stroke="#E3C77A"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
          {/* 4 góc triện mảnh */}
          <path d="M56 108V56H108" stroke="#6FD3C1" strokeOpacity="0.72" strokeWidth="2.5" />
          <path d="M972 56H1024V108" stroke="#6FD3C1" strokeOpacity="0.72" strokeWidth="2.5" />
          <path d="M56 1812V1864H108" stroke="#6FD3C1" strokeOpacity="0.72" strokeWidth="2.5" />
          <path d="M972 1864H1024V1812" stroke="#6FD3C1" strokeOpacity="0.72" strokeWidth="2.5" />
          {/* Vòng tinh bàn mảnh trung tâm */}
          <circle
            cx="540"
            cy="900"
            r="420"
            stroke="#6FD3C1"
            strokeOpacity="0.12"
            strokeWidth="1.5"
          />
          <circle
            cx="540"
            cy="900"
            r="340"
            stroke="#E3C77A"
            strokeOpacity="0.1"
            strokeWidth="1.2"
            strokeDasharray="6 12"
          />
          <circle
            cx="540"
            cy="900"
            r="250"
            stroke="#6FD3C1"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
        </svg>

        {/* Đầu thẻ */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(111, 211, 193, 0.28)',
            paddingBottom: '40px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-ngang.webp"
              alt=""
              width={84}
              height={84}
              style={{
                width: '84px',
                height: '84px',
                borderRadius: '16px',
                border: '1.5px solid rgba(111, 211, 193, 0.48)',
                boxShadow: '0 0 24px rgba(111, 211, 193, 0.22)',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span
                style={{
                  fontFamily: 'var(--font-cormorant), Georgia, serif',
                  fontSize: '40px',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: '#E8EEF2',
                }}
              >
                THIÊN CƠ CÁC
              </span>
              <span
                style={{
                  fontSize: '21px',
                  letterSpacing: '0.2em',
                  color: '#6FD3C1',
                }}
              >
                VÂN HẢI MỆNH LÝ
              </span>
            </div>
          </div>

          <span
            style={{
              backgroundColor: 'rgba(192, 57, 43, 0.18)',
              color: '#F07167',
              border: '1.5px solid rgba(240, 113, 103, 0.55)',
              padding: '12px 26px',
              borderRadius: '999px',
              fontSize: '21px',
              fontWeight: 700,
              letterSpacing: '0.12em',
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
            gap: '48px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <h2
              style={{
                fontFamily: 'var(--font-cormorant), Georgia, serif',
                fontSize: '82px',
                fontWeight: 700,
                lineHeight: 1.14,
                margin: 0,
                color: '#F2F6F9',
              }}
            >
              {headline}
            </h2>
            <div
              style={{
                width: '160px',
                height: '2px',
                background:
                  'linear-gradient(90deg, #6FD3C1 0%, rgba(227, 199, 122, 0.7) 60%, transparent 100%)',
              }}
            />
            <p
              style={{
                fontSize: '33px',
                lineHeight: 1.48,
                margin: 0,
                color: '#B8C7D6',
              }}
            >
              {subtitle}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              backgroundColor: 'rgba(18, 27, 42, 0.86)',
              border: '1.5px solid rgba(111, 211, 193, 0.28)',
              borderRadius: '18px',
              padding: '44px 48px',
              boxShadow: 'inset 0 1px 0 rgba(232, 238, 242, 0.08)',
            }}
          >
            {highlights.slice(0, 4).map((item, idx, arr) => (
              <div
                key={item.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom:
                    idx < arr.length - 1
                      ? '1px solid rgba(111, 211, 193, 0.16)'
                      : 'none',
                  paddingBottom: idx < arr.length - 1 ? '20px' : '0px',
                  gap: '24px',
                }}
              >
                <span style={{ fontSize: '27px', color: '#9FB0BF' }}>
                  {item.label}
                </span>
                <span
                  style={{
                    fontSize: '32px',
                    fontWeight: 700,
                    color: idx === 0 ? '#E3C77A' : '#E8EEF2',
                    textAlign: 'right',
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
            borderTop: '1px solid rgba(111, 211, 193, 0.28)',
            paddingTop: '40px',
            gap: '28px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span
              style={{
                fontSize: '26px',
                fontWeight: 700,
                color: '#6FD3C1',
                letterSpacing: '0.02em',
              }}
            >
              {shortDisplayUrl}
            </span>
            <span style={{ fontSize: '23px', color: '#C4D1DC' }}>
              Quét mã QR để mở lại lá số / quẻ chi tiết
            </span>
            <span style={{ fontSize: '20px', color: '#8FA3B5' }}>
              Nội dung mang tính tham khảo văn hóa, giải trí.
            </span>
          </div>

          {qrDataUrl ? (
            <div
              style={{
                padding: '10px',
                borderRadius: '14px',
                border: '1.5px solid rgba(111, 211, 193, 0.45)',
                backgroundColor: '#E8EEF2',
                boxShadow: '0 0 24px rgba(111, 211, 193, 0.18)',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt="Mã QR liên kết chia sẻ"
                width={168}
                height={168}
                style={{
                  display: 'block',
                  borderRadius: '6px',
                }}
              />
            </div>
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
          <div className="max-w-md w-full tcc-panel border-jade/35 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-xl font-bold text-moon">
                  Thẻ Ảnh Chia Sẻ 9:16
                </h3>
                <p className="text-xs text-jade font-medium">
                  Nhấn giữ vào ảnh để lưu (trên Safari iOS, Zalo, Facebook, TikTok)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPng(null)}
                aria-label="Đóng hộp thoại lưu ảnh"
                className="tcc-btn-secondary touch-target inline-flex items-center justify-center px-2.5 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[62dvh] overflow-y-auto rounded-lg border border-jade/20 bg-bg-deep/90 p-2.5 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewPng}
                alt="Thẻ ảnh chia sẻ 9:16 Thiên Cơ Các"
                className="w-full max-w-[280px] h-auto rounded-md"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <a
                href={previewPng}
                download={fileName}
                className="jade-plaque-btn sword-sheen touch-target inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium"
              >
                <Download className="w-4 h-4 text-jade" aria-hidden="true" />
                <span>Tải ảnh PNG</span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewPng(null)}
                className="tcc-btn-secondary touch-target px-4 py-2 text-xs sm:text-sm cursor-pointer"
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
