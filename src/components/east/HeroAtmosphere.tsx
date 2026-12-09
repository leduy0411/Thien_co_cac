'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef } from 'react';
import { PauseWhenOffscreen } from '@/components/motion/PauseWhenOffscreen';

/** 8 quẻ Bát Quái (Tiên Thiên): mỗi quẻ gồm 3 hào từ ngoài vào trong (1 = nét liền, 0 = nét đứt), KHÔNG dùng Unicode */
const EIGHT_TRIGRAM_BARS: ReadonlyArray<readonly [0 | 1, 0 | 1, 0 | 1]> = [
  [1, 1, 1], // Càn
  [0, 1, 1], // Đoài
  [1, 0, 1], // Ly
  [0, 0, 1], // Chấn
  [1, 1, 0], // Tốn
  [0, 1, 0], // Khảm
  [1, 0, 0], // Cấn
  [0, 0, 0], // Khôn
];

/** 1×1 ảnh trong suốt nội tuyến: đảm bảo màn hình < 768px KHÔNG bao giờ tải ảnh desktop */
const EMPTY_PIXEL_DATA_URI =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';

/** 10 đốm linh khí --jade nhỏ (3–4.5px): 5 đốm trên mobile (<= 6), 10 đốm trên desktop (8–12) */
const JADE_QI_ORBS = [
  { left: '14%', bottom: '18%', size: 3.5, dur: '11.5s', delay: '0s', drift: '14px', desktopOnly: false },
  { left: '32%', bottom: '14%', size: 3, dur: '13.5s', delay: '-3.4s', drift: '-12px', desktopOnly: false },
  { left: '53%', bottom: '20%', size: 4, dur: '12s', delay: '-6.1s', drift: '10px', desktopOnly: false },
  { left: '72%', bottom: '16%', size: 3.5, dur: '14s', delay: '-2.2s', drift: '-14px', desktopOnly: false },
  { left: '86%', bottom: '22%', size: 3, dur: '11s', delay: '-7.8s', drift: '-10px', desktopOnly: false },
  // 5 đốm bổ sung chỉ hiển thị trên desktop (md+, tổng 10 đốm)
  { left: '22%', bottom: '26%', size: 3, dur: '12.6s', delay: '-8.4s', drift: '12px', desktopOnly: true },
  { left: '41%', bottom: '12%', size: 3.5, dur: '10.8s', delay: '-4.2s', drift: '-10px', desktopOnly: true },
  { left: '61%', bottom: '24%', size: 4.5, dur: '13.4s', delay: '-6.8s', drift: '14px', desktopOnly: true },
  { left: '79%', bottom: '28%', size: 3, dur: '14.5s', delay: '-9.1s', drift: '-12px', desktopOnly: true },
  { left: '47%', bottom: '10%', size: 3.5, dur: '12.2s', delay: '-1.5s', drift: '16px', desktopOnly: true },
] as const;

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const start = polar(cx, cy, r, startDeg);
  const end = polar(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg <= 180 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

/**
 * Vòng Bát Quái SVG 3 tầng lộ một nửa phía sau tiêu đề Hero:
 * - Mỗi nhóm <g> xoay đều có vòng định tâm `r="434"` suốt biên nên `transform-box: fill-box; transform-origin: center`
 *   xoay chuẩn xác tuyệt đối quanh tâm (450, 450).
 * - Tầng 1 (vòng ngoài, opacity 0.5, xoay thuận 70s): 2 vòng đồng tâm 1.5px, 60 vạch chia dài/ngắn/nổi bật không đều
 *   + phù văn khác nhau theo phương + MỘT chấm sáng --jade có đuôi sao băng (20s/vòng) + đợt sáng lướt 12s (opacity).
 * - Tầng 2 (vòng giữa, opacity 0.6, xoay NGƯỢC 50s): 8 quẻ Bát Quái vẽ bằng 3 vạch SVG liền/đứt nét đều.
 * - Tầng 3 (vòng trong, opacity 0.45, xoay thuận 90s): bát giác + hoa văn tường vân có điểm nhấn bất đối xứng.
 * - Tâm vòng: Thái Cực Đồ nhỏ tĩnh (không xoay).
 */
function JadeBaguaFormationSvg({ className = '' }: { className?: string }) {
  const cx = 450;
  const cy = 450;

  // 60 khấc chia kiểu la bàn không đều (dài/vừa/ngắn xen kẽ + 4 vạch chính vươn dài hẳn ở 0/90/180/270°)
  const sixtyTicks = Array.from({ length: 60 }, (_, idx) => {
    const angle = idx * 6;
    const isCardinal = idx % 15 === 0;
    const isMajor = idx % 5 === 0;
    const isMid = idx % 2 === 0;
    const outerRadius = isCardinal ? 444 : isMajor ? 438 : 434;
    const innerRadius = isCardinal ? 412 : isMajor ? 418 : isMid ? 424 : 428;
    const outer = polar(cx, cy, outerRadius, angle);
    const inner = polar(cx, cy, innerRadius, angle);
    return { angle, isCardinal, isMajor, outer, inner };
  });

  // 24 phù văn hình học không đối xứng đều theo cung (đan xen nhiều nét khác biệt để thấy rõ góc quay)
  const twentyFourRunes = Array.from({ length: 24 }, (_, idx) => ({
    angle: idx * 15,
    variant: idx % 6,
    accented: idx === 2 || idx === 9 || idx === 16 || idx === 21,
  }));

  // 24 đoạn cung sáng lướt quanh vòng ngoài mỗi 12s (chỉ dùng opacity)
  const glintArcs = Array.from({ length: 24 }, (_, idx) => {
    const startDeg = idx * 15;
    const endDeg = startDeg + 17;
    return {
      idx,
      d: describeArc(cx, cy, 434, startDeg, endDeg),
      delaySec: ((idx / 24) * 2.8).toFixed(2),
    };
  });

  // Đuôi sao băng mờ chạy quanh rìa ngoài (r=434): 36°..0° ngược chiều kim đồng hồ phía sau đầu sáng tại góc 0°
  const cometHead = polar(cx, cy, 434, 0);
  const cometTailFar = describeArc(cx, cy, 434, 326, 359.8);
  const cometTailNear = describeArc(cx, cy, 434, 344, 359.8);

  // Bát giác vòng trong (r = 250 và bát giác lồng r = 208)
  const innerOctagonOuter = Array.from({ length: 8 }, (_, i) => {
    const p = polar(cx, cy, 250, i * 45 + 22.5);
    return `${p.x},${p.y}`;
  }).join(' ');

  const innerOctagonInner = Array.from({ length: 8 }, (_, i) => {
    const p = polar(cx, cy, 208, i * 45);
    return `${p.x},${p.y}`;
  }).join(' ');

  return (
    <div
      aria-hidden="true"
      className={`relative select-none ${className}`}
      style={{
        filter: 'drop-shadow(0 0 10px rgba(111, 211, 193, 0.35))',
      }}
    >
      <svg
        viewBox="0 0 900 900"
        fill="none"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id="hero-comet-tail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6fd3c1" stopOpacity="0" />
            <stop offset="65%" stopColor="#6fd3c1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#e8eef2" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* TẦNG 1 — VÒNG NGOÀI (opacity 0.5, xoay thuận 70s, fill-box + center) */}
        <g className="animate-bagua-outer-70s" opacity="0.5">
          {/* Vòng định tâm r=444 để fill-box luôn cân đúng (450, 450) */}
          <circle cx={cx} cy={cy} r="444" stroke="transparent" strokeWidth="1" />
          <circle cx={cx} cy={cy} r="434" stroke="#6fd3c1" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r="416" stroke="#6fd3c1" strokeWidth="1.2" strokeOpacity="0.82" />
          <circle cx={cx} cy={cy} r="388" stroke="#6fd3c1" strokeWidth="1.3" strokeOpacity="0.8" />

          {sixtyTicks.map((t) => (
            <line
              key={`tick-${t.angle}`}
              x1={t.inner.x}
              y1={t.inner.y}
              x2={t.outer.x}
              y2={t.outer.y}
              stroke="#6fd3c1"
              strokeWidth={t.isCardinal ? 2 : t.isMajor ? 1.5 : 1}
              strokeOpacity={t.isCardinal ? 1 : t.isMajor ? 0.9 : 0.65}
            />
          ))}

          {twentyFourRunes.map((rune) => (
            <g
              key={`rune-${rune.angle}`}
              transform={`translate(${cx} ${cy}) rotate(${rune.angle}) translate(0 -402)`}
              stroke="#6fd3c1"
              strokeWidth={rune.accented ? '1.6' : '1.25'}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {rune.variant === 0 ? (
                <path d="M-7 -4H7M0 -7V7M-4 4H4" />
              ) : rune.variant === 1 ? (
                <path d="M-5 -5L0 -1L5 -5M-5 2H5M0 -1V6" />
              ) : rune.variant === 2 ? (
                <path d="M-6 -4H6V3H-3V0H4" />
              ) : rune.variant === 3 ? (
                <path d="M0 -7L6 0L0 7L-6 0Z" />
              ) : rune.variant === 4 ? (
                <path d="M-6 -3L0 -7L6 -3M-4 3H4M0 -7V7" />
              ) : (
                <path d="M-5 -5H5M-3 0H3M-6 5H6" />
              )}
              {rune.accented ? (
                <circle cx="0" cy="-11" r="2.2" fill="#6fd3c1" stroke="none" />
              ) : null}
            </g>
          ))}
        </g>

        {/* SAO BĂNG --JADE CÓ ĐUÔI MỜ CHẠY QUANH VÒNG NGOÀI (1 vòng 20s, fill-box + center quanh 450,450) */}
        <g className="animate-bagua-comet-20s">
          <circle cx={cx} cy={cy} r="444" stroke="transparent" strokeWidth="1" />
          <path
            d={cometTailFar}
            stroke="url(#hero-comet-tail-grad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d={cometTailNear}
            stroke="#6fd3c1"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.88"
          />
          <circle cx={cometHead.x} cy={cometHead.y} r="9" fill="#6fd3c1" fillOpacity="0.28" />
          <circle cx={cometHead.x} cy={cometHead.y} r="4.2" fill="#e8eef2" />
        </g>

        {/* ĐỢT SÁNG LƯỚT MỖI 12s QUÉT 1 VÒNG QUANH VÀNH NGOÀI (CHỈ DÙNG OPACITY) */}
        <g>
          {glintArcs.map((arc) => (
            <path
              key={`glint-${arc.idx}`}
              d={arc.d}
              stroke="#6fd3c1"
              strokeWidth="2.6"
              strokeLinecap="round"
              className="animate-bagua-glint-12s"
              style={{ animationDelay: `${arc.delaySec}s` }}
            />
          ))}
        </g>

        {/* TẦNG 2 — VÒNG GIỮA: 8 quẻ Bát Quái vẽ bằng 3 vạch liền/đứt nét đều (opacity 0.6, xoay NGƯỢC 50s) */}
        <g className="animate-bagua-mid-50s-reverse" opacity="0.6">
          <circle cx={cx} cy={cy} r="444" stroke="transparent" strokeWidth="1" />
          <circle cx={cx} cy={cy} r="364" stroke="#6fd3c1" strokeWidth="1.5" strokeOpacity="0.88" />
          <circle
            cx={cx}
            cy={cy}
            r="282"
            stroke="#6fd3c1"
            strokeWidth="1.4"
            strokeDasharray="8 6"
            strokeOpacity="0.82"
          />

          {/* 8 nét ngăn chia nhẹ giữa các cung quẻ */}
          {Array.from({ length: 8 }, (_, idx) => {
            const p1 = polar(cx, cy, 286, idx * 45 + 22.5);
            const p2 = polar(cx, cy, 360, idx * 45 + 22.5);
            return (
              <line
                key={`div-${idx}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#6fd3c1"
                strokeWidth="1.2"
                strokeOpacity="0.65"
              />
            );
          })}

          {/* 8 quẻ Bát Quái vẽ bằng 3 vạch SVG liền/đứt (tuyệt đối không dùng Unicode) */}
          {EIGHT_TRIGRAM_BARS.map((bars, idx) => (
            <g
              key={`trigram-${idx}`}
              transform={`translate(${cx} ${cy}) rotate(${idx * 45}) translate(0 -323)`}
            >
              {bars.map((isSolid, barIdx) => {
                const y = (barIdx - 1) * 14;
                if (isSolid === 1) {
                  return (
                    <line
                      key={`bar-${barIdx}`}
                      x1="-34"
                      y1={y}
                      x2="34"
                      y2={y}
                      stroke="#6fd3c1"
                      strokeWidth="3.2"
                      strokeLinecap="butt"
                    />
                  );
                }
                return (
                  <g key={`bar-${barIdx}`}>
                    <line
                      x1="-34"
                      y1={y}
                      x2="-6"
                      y2={y}
                      stroke="#6fd3c1"
                      strokeWidth="3.2"
                      strokeLinecap="butt"
                    />
                    <line
                      x1="6"
                      y1={y}
                      x2="34"
                      y2={y}
                      stroke="#6fd3c1"
                      strokeWidth="3.2"
                      strokeLinecap="butt"
                    />
                  </g>
                );
              })}
            </g>
          ))}
        </g>

        {/* TẦNG 3 — VÒNG TRONG: Bát giác & tường vân bất đối xứng (opacity 0.45, xoay thuận 90s) */}
        <g className="animate-bagua-inner-90s" opacity="0.45">
          <circle cx={cx} cy={cy} r="444" stroke="transparent" strokeWidth="1" />
          <polygon
            points={innerOctagonOuter}
            stroke="#6fd3c1"
            strokeWidth="1.5"
          />
          <polygon
            points={innerOctagonInner}
            stroke="#6fd3c1"
            strokeWidth="1.25"
            strokeDasharray="6 5"
          />
          <circle cx={cx} cy={cy} r="154" stroke="#6fd3c1" strokeWidth="1.3" />

          {/* 8 hoa văn tường vân quanh vành trong, đỉnh 0° & 180° có điểm nhấn lớn hơn để thấy rõ độ xoay */}
          {Array.from({ length: 8 }, (_, idx) => {
            const isMajorMotif = idx === 0 || idx === 4;
            return (
              <g
                key={`cloud-motif-${idx}`}
                transform={`translate(${cx} ${cy}) rotate(${idx * 45 + 22.5}) translate(0 -180)`}
                stroke="#6fd3c1"
                strokeWidth={isMajorMotif ? '1.7' : '1.3'}
                strokeLinecap="round"
              >
                <path d="M-20 4C-16 -6 -6 -6 -2 0C2 6 12 6 16 -2C19 -6 14 -11 10 -8" />
                <path d="M-12 -5C-8 -10 -2 -10 2 -6" strokeOpacity="0.75" />
                <circle
                  cx="0"
                  cy="-14"
                  r={isMajorMotif ? '3.2' : '1.8'}
                  fill="#6fd3c1"
                  stroke="none"
                />
              </g>
            );
          })}

          {/* 8 tia mảnh nối bát giác vào vòng tâm (2 tia đối diện đậm hơn để tạo hướng nhận diện) */}
          {Array.from({ length: 8 }, (_, idx) => {
            const p1 = polar(cx, cy, 86, idx * 45);
            const p2 = polar(cx, cy, 154, idx * 45);
            const isAxis = idx % 4 === 0;
            return (
              <line
                key={`inner-spoke-${idx}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#6fd3c1"
                strokeWidth={isAxis ? 1.6 : 1.1}
                strokeOpacity={isAxis ? 0.95 : 0.6}
              />
            );
          })}
        </g>

        {/* TÂM VÒNG — THÁI CỰC ĐỒ NHỎ TĨNH (KHÔNG XOAY) */}
        <g opacity="0.45">
          <circle cx={cx} cy={cy} r="58" stroke="#6fd3c1" strokeWidth="1.5" />
          <path
            d={`M ${cx} ${cy - 58} A 29 29 0 0 1 ${cx} ${cy} A 29 29 0 0 0 ${cx} ${cy + 58}`}
            stroke="#6fd3c1"
            strokeWidth="1.4"
          />
          <circle cx={cx} cy={cy - 29} r="6.5" stroke="#6fd3c1" strokeWidth="1.4" />
          <circle cx={cx} cy={cy + 29} r="6.5" fill="#6fd3c1" fillOpacity="0.82" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Dải mây lặp liền mạch từ hero-5-may.webp:
 * - Ghép [gốc, lật ngang, gốc, lật ngang] thành băng 400% dịch -50% (chồng 1px tránh khe DPI lẻ).
 * - Mask làm mờ mềm mép trên & mép dưới (25%) để tuyệt đối không tạo đường ngang thẳng.
 */
function SeamlessCloudRibbon({
  animationClass,
  className = '',
  opacity,
  desktopOnly = false,
}: {
  animationClass: string;
  className?: string;
  opacity: number;
  desktopOnly?: boolean;
}) {
  const tiles = [false, true, false, true] as const;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 overflow-hidden ${className}`}
      style={{
        mixBlendMode: 'screen',
        opacity,
        WebkitMaskImage:
          'linear-gradient(to bottom, transparent 0%, #000 26%, #000 74%, transparent 100%)',
        maskImage:
          'linear-gradient(to bottom, transparent 0%, #000 26%, #000 74%, transparent 100%)',
      }}
    >
      <div className={`flex w-[400%] h-full ${animationClass}`}>
        {tiles.map((flipped, idx) => (
          <div key={idx} className="relative w-[calc(25%+1px)] -mr-px h-full shrink-0">
            {desktopOnly ? (
              <picture className="block w-full h-full">
                <source
                  media="(min-width: 768px)"
                  srcSet="/images/hero-5-may.webp"
                  type="image/webp"
                />
                <img
                  src={EMPTY_PIXEL_DATA_URI}
                  alt=""
                  width={1440}
                  height={480}
                  decoding="async"
                  className="w-full h-full object-cover object-center select-none"
                  style={flipped ? { transform: 'scaleX(-1)' } : undefined}
                />
              </picture>
            ) : (
              <img
                src="/images/hero-5-may.webp"
                alt=""
                width={1440}
                height={480}
                decoding="async"
                className="w-full h-full object-cover object-center select-none"
                style={flipped ? { transform: 'scaleX(-1)' } : undefined}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Hero Trang Chủ Thiên Cơ Các — 5 Lớp Tiên Hiệp hòa tông "Dạ Tiên Giới":
 * - Hòa màu chung trên toàn bộ lớp ảnh bằng overlay xanh mực đêm.
 * - Thêm lớp núi xa không khí (hero-2, opacity 0.5) phía sau núi giữa để tăng chiều sâu.
 * - Núi giữa (hero-3) tràn mép trái -9% và cây tùng (hero-4) tràn mép phải/dưới,
 *   lọc brightness(0.7) saturate(0.8) + ánh trăng viền drop-shadow + mask feather 16–20%.
 * - Quầng sáng trăng 40vw + tia sáng trăng mờ (opacity <= 0.08) xoay siêu chậm 180s.
 * - Lớp sương mây hero-5 phủ đè lên chân & rìa núi + sương đáy dày dần về --bg.
 */
export function HeroAtmosphere({ children }: { children: React.ReactNode }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const baguaRef = useRef<HTMLDivElement | null>(null);

  // Chỉ giữ nghiêng/parallax chuột rất nhẹ (tối đa 8px, ±3°) cho vòng Bát Quái;
  // Toàn bộ hậu cảnh núi non (hero-2, hero-3) và cây tùng (hero-4) đứng yên cố định.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopQuery = window.matchMedia('(min-width: 768px)');
    const finePointerQuery = window.matchMedia('(pointer: fine)');

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;
    let rafId: number | null = null;

    const resetTransforms = () => {
      if (baguaRef.current) baguaRef.current.style.transform = '';
    };

    const isMotionReducedNow = () => {
      const pref = document.documentElement.dataset.motion;
      if (pref === 'on') return false;
      if (pref === 'off') return true;
      return reducedMotionQuery.matches;
    };

    const applyTransforms = () => {
      rafId = null;

      if (isMotionReducedNow() || !desktopQuery.matches) {
        resetTransforms();
        return;
      }

      currentMouseX += (targetMouseX - currentMouseX) * 0.12;
      currentMouseY += (targetMouseY - currentMouseY) * 0.12;

      if (baguaRef.current) {
        const mx = -currentMouseX * 8;
        const my = -currentMouseY * 8;
        const tiltX = 8 - currentMouseY * 3;
        const tiltY = currentMouseX * 3;
        baguaRef.current.style.transform = `perspective(1100px) translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      }

      const settled =
        Math.abs(targetMouseX - currentMouseX) < 0.004 &&
        Math.abs(targetMouseY - currentMouseY) < 0.004;

      if (!settled) {
        rafId = window.requestAnimationFrame(applyTransforms);
      }
    };

    const scheduleFrame = () => {
      if (isMotionReducedNow() || !desktopQuery.matches) {
        resetTransforms();
        return;
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyTransforms);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !finePointerQuery.matches) return;
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      targetMouseX = nx;
      targetMouseY = ny;
      scheduleFrame();
    };

    const onPointerLeave = () => {
      targetMouseX = 0;
      targetMouseY = 0;
      scheduleFrame();
    };

    const onEnvChange = () => {
      if (isMotionReducedNow() || !desktopQuery.matches) {
        resetTransforms();
      }
    };

    const attrObserver = new MutationObserver(onEnvChange);
    attrObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });

    const sectionEl = sectionRef.current;
    sectionEl?.addEventListener('pointermove', onPointerMove, { passive: true });
    sectionEl?.addEventListener('pointerleave', onPointerLeave);
    reducedMotionQuery.addEventListener('change', onEnvChange);
    desktopQuery.addEventListener('change', onEnvChange);

    return () => {
      attrObserver.disconnect();
      sectionEl?.removeEventListener('pointermove', onPointerMove);
      sectionEl?.removeEventListener('pointerleave', onPointerLeave);
      reducedMotionQuery.removeEventListener('change', onEnvChange);
      desktopQuery.removeEventListener('change', onEnvChange);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[92svh] md:h-[min(100svh,900px)] md:min-h-[700px] overflow-hidden bg-bg"
    >
      {/* Toàn bộ lớp ảnh & hiệu ứng nằm chung 1 stacking context trong PauseWhenOffscreen */}
      <PauseWhenOffscreen
        label="HeroAtmosphere"
        rootMargin="100px 0px"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      >
        {/* LỚP 1 (z-[1]): Trời đêm & trăng (Desktop: hero-1-troi.webp 65% center | Mobile: hero-mobile.webp center top) */}
        <picture className="pointer-events-none absolute inset-0 z-[1] block w-full h-full">
          <source
            media="(min-width: 768px)"
            srcSet="/images/hero-1-troi.webp"
            type="image/webp"
          />
          <img
            src="/images/hero-mobile.webp"
            alt=""
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover object-top md:object-[65%_center] select-none"
          />
        </picture>

        {/* QUẦNG SÁNG TRĂNG & TIA SÁNG RẤT MỜ (Desktop only, z-[1.5 -> 2]): bán kính ~40% chiều rộng, tia xoay siêu chậm 180s */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute right-[15%] xl:right-[18%] top-[23%] -translate-y-1/2 translate-x-1/2 w-[76vw] max-w-[1160px] aspect-square z-[2]"
          style={{ mixBlendMode: 'screen' }}
        >
          {/* Quầng sáng trăng lớn rgba(180,220,230,0.15) mờ dần */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(180, 220, 230, 0.15) 0%, rgba(160, 210, 220, 0.08) 38%, rgba(111, 211, 193, 0.03) 62%, transparent 78%)',
            }}
          />
          {/* Tia ánh trăng xiên cực mờ (opacity 0.07 <= 0.08) xoay rất chậm */}
          <div
            className="animate-moonbeams-slow absolute inset-[6%] rounded-full opacity-[0.07]"
            style={{
              background:
                'conic-gradient(from 195deg at 50% 50%, transparent 0deg, rgba(190, 230, 240, 0.9) 12deg, transparent 28deg, transparent 58deg, rgba(160, 215, 225, 0.8) 70deg, transparent 88deg, transparent 140deg, rgba(180, 220, 230, 0.7) 152deg, transparent 174deg, transparent 235deg, rgba(190, 230, 240, 0.85) 252deg, transparent 275deg, transparent 360deg)',
              WebkitMaskImage:
                'radial-gradient(circle at center, #000 10%, rgba(0,0,0,0.65) 45%, transparent 72%)',
              maskImage:
                'radial-gradient(circle at center, #000 10%, rgba(0,0,0,0.65) 45%, transparent 72%)',
            }}
          />
        </div>

        {/* LỚP 2A (z-[2], Desktop only): Dãy núi xa không khí mờ hơn phía sau núi giữa — opacity 0.5, nhạt màu, parallax 0.06 */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-x-0 bottom-[16%] h-[42%] z-[2]"
          style={{
            mixBlendMode: 'multiply',
            opacity: 0.5,
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, #000 22%, #000 76%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, #000 22%, #000 76%, transparent 100%)',
          }}
        >
          <div
            className="w-full h-full"
            style={{ transform: 'scaleX(-1)' }}
          >
            <picture className="block w-full h-full">
              <source
                media="(min-width: 768px)"
                srcSet="/images/hero-2-nui-xa.webp"
                type="image/webp"
              />
              <img
                src={EMPTY_PIXEL_DATA_URI}
                alt=""
                width={1600}
                height={533}
                decoding="async"
                className="w-full h-full object-cover object-bottom select-none"
                style={{ filter: 'brightness(0.82) saturate(0.55) blur(1.2px)' }}
              />
            </picture>
          </div>
        </div>

        {/* LỚP 2B (z-[2], Desktop only): Dãy núi xa chính — multiply, 45% dưới, opacity 0.85, parallax 0.1 */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-x-0 bottom-0 h-[45%] z-[2]"
          style={{
            mixBlendMode: 'multiply',
            opacity: 0.85,
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, #000 20%, #000 82%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, #000 20%, #000 82%, transparent 100%)',
          }}
        >
          <div className="w-full h-full">
            <picture className="block w-full h-full">
              <source
                media="(min-width: 768px)"
                srcSet="/images/hero-2-nui-xa.webp"
                type="image/webp"
              />
              <img
                src={EMPTY_PIXEL_DATA_URI}
                alt=""
                width={1600}
                height={533}
                decoding="async"
                className="w-full h-full object-cover object-bottom select-none"
              />
            </picture>
          </div>
        </div>

        {/* LỚP 3 (z-[3], Desktop only): Mây khói lớp 1 phía sau núi giữa — screen, opacity 0.46, lặp liền mạch 90s */}
        <SeamlessCloudRibbon
          desktopOnly
          animationClass="animate-cloud-ribbon-90s"
          opacity={0.46}
          className="hidden md:block bottom-[16%] h-[48%] z-[3]"
        />

        {/* LỚP 4 (z-[4], Desktop only): Núi giữa lầu các — tràn mép TRÁI (-9%), cao 98%,
            filter brightness(0.7) saturate(0.8) + ánh trăng viền mép núi hướng về mặt trăng,
            mask kết hợp linear + radial feather rộng 16–20% mỗi cạnh, đèn lầu các 4s, parallax 0.2 */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -left-[9%] bottom-[-2%] h-[98%] aspect-[2/3] z-[4]"
        >
          <div className="relative w-full h-full">
            <div
              className="w-full h-full"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 76% 80% at 44% 52%, #000 50%, transparent 96%), linear-gradient(to bottom, transparent 0%, #000 16%, #000 80%, transparent 100%), linear-gradient(to right, #000 0%, #000 80%, transparent 100%)',
                WebkitMaskComposite: 'source-in',
                maskImage:
                  'radial-gradient(ellipse 76% 80% at 44% 52%, #000 50%, transparent 96%), linear-gradient(to bottom, transparent 0%, #000 16%, #000 80%, transparent 100%), linear-gradient(to right, #000 0%, #000 80%, transparent 100%)',
                maskComposite: 'intersect',
              }}
            >
              <picture className="block w-full h-full">
                <source
                  media="(min-width: 768px)"
                  srcSet="/images/hero-3-nui-giua.webp"
                  type="image/webp"
                />
                <img
                  src={EMPTY_PIXEL_DATA_URI}
                  alt=""
                  width={768}
                  height={1152}
                  decoding="async"
                  className="w-full h-full object-contain object-left-bottom select-none"
                  style={{
                    filter:
                      'brightness(0.7) saturate(0.8) drop-shadow(6px -4px 14px rgba(160, 210, 220, 0.25))',
                  }}
                />
              </picture>
            </div>

            {/* Vầng sáng ấm nhẹ tại ô đèn lầu các (72.4% x, 18.2% y), nhấp nháy chậm 4s */}
            <span
              className="animate-pavilion-glow absolute rounded-full"
              style={{
                left: '72.4%',
                top: '18.2%',
                width: '11%',
                height: '7%',
                mixBlendMode: 'screen',
                background:
                  'radial-gradient(circle, rgba(255, 224, 148, 0.72) 0%, rgba(227, 199, 122, 0.28) 44%, rgba(227, 199, 122, 0) 76%)',
              }}
            />
          </div>
        </div>

        {/* LỚP HÒA MÀU CẢNH VẬT (z-[4]): phủ lên nền trời và núi xa TRƯỚC Vòng Bát Quái để Bát Quái --jade z-[5] giữ nguyên độ sáng & sắc nét */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4]"
          style={{
            background:
              'linear-gradient(180deg, rgba(10, 15, 26, 0.25) 0%, rgba(14, 32, 44, 0.35) 60%, rgba(10, 15, 26, 0.7) 100%)',
          }}
        />

        {/* LỚP 5A (z-[5]): Vòng Bát Quái 3 tầng LỘ MỘT NỬA phía sau tiêu đề (tách 3 lớp transform lồng nhau):
            - Lớp ngoài: căn giữa tại (50%, 65%) & mask tan dần vào biển mây (0..55% đen, 85% trong suốt).
            - Lớp giữa (baguaRef): parallax chuột (ngược chiều tối đa 8px, nghiêng ±3°).
            - Lớp trong (SVG <g>): xoay độc lập 70s / -50s / 90s + sao băng 20s bằng fill-box + center. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[65%] -translate-x-1/2 -translate-y-1/2 z-[5] w-[120vw] md:w-[min(78vw,900px)] aspect-square"
          style={{
            WebkitMaskImage:
              'linear-gradient(180deg, #000 0%, #000 55%, transparent 85%)',
            maskImage:
              'linear-gradient(180deg, #000 0%, #000 55%, transparent 85%)',
          }}
        >
          <div
            ref={baguaRef}
            className="w-full h-full will-change-transform md:[transform:perspective(1100px)_rotateX(8deg)]"
          >
            <JadeBaguaFormationSvg className="w-full h-full" />
          </div>
        </div>

        {/* LỚP 7 (z-[6], Desktop only): Vách đá & cây tùng cận cảnh — tràn mép PHẢI (-6%) và mép DƯỚI (-6%),
            lật ngang, cao 56%, brightness(0.7) saturate(0.8) + ánh trăng viền drop-shadow + mask feather 18% */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -right-[6%] -bottom-[6%] h-[56%] aspect-[1214/1296] z-[6]"
        >
          <div
            className="w-full h-full"
            style={{ transform: 'scaleX(-1)' }}
          >
            <div
              className="w-full h-full"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 84% 84% at 46% 52%, #000 54%, transparent 98%), linear-gradient(to bottom, transparent 0%, #000 16%, #000 82%, transparent 100%)',
                WebkitMaskComposite: 'source-in',
                maskImage:
                  'radial-gradient(ellipse 84% 84% at 46% 52%, #000 54%, transparent 98%), linear-gradient(to bottom, transparent 0%, #000 16%, #000 82%, transparent 100%)',
                maskComposite: 'intersect',
              }}
            >
              <picture className="block w-full h-full">
                <source
                  media="(min-width: 768px)"
                  srcSet="/images/hero-4-can-canh.webp"
                  type="image/webp"
                />
                <img
                  src={EMPTY_PIXEL_DATA_URI}
                  alt=""
                  width={800}
                  height={854}
                  decoding="async"
                  className="w-full h-full object-contain object-right-bottom select-none"
                  style={{
                    filter:
                      'brightness(0.7) saturate(0.8) drop-shadow(4px -6px 14px rgba(160, 210, 220, 0.25))',
                  }}
                />
              </picture>
            </div>
          </div>
        </div>

        {/* LỚP 6 (z-[7]): Lớp sương mây hero-5 ĐÈ LÊN chân & rìa của cả núi trái lẫn cây tùng phải che hẳn đường nối —
            dùng class .animate-cloud-ribbon-layer2 (60s ngược chiều desktop, 75s mobile) */}
        <SeamlessCloudRibbon
          animationClass="animate-cloud-ribbon-layer2"
          opacity={0.42}
          className="bottom-[2%] md:bottom-[-2%] h-[32%] md:h-[42%] z-[7]"
        />

        {/* Đốm linh khí --jade nhỏ (3–4.5px): 5 đốm mobile, 10 đốm desktop; tự ẩn khi bật reduced-motion */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[8]">
          {JADE_QI_ORBS.map((p, idx) => (
            <span
              key={idx}
              className={`animate-qi-particle absolute rounded-full ${
                p.desktopOnly ? 'hidden md:block' : 'block'
              }`}
              style={
                {
                  left: p.left,
                  bottom: p.bottom,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: '#6fd3c1',
                  boxShadow: '0 0 8px 1.5px rgba(111, 211, 193, 0.72)',
                  '--qi-dur': p.dur,
                  '--qi-delay': p.delay,
                  '--qi-drift': p.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </PauseWhenOffscreen>

      {/* Đáy Hero: lớp sương đặc dày dần từ dưới lên (240px) che hẳn chân núi & chân cây, hòa liền vào --bg */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[9] h-[240px]"
        style={{
          background:
            'linear-gradient(to top, #0a0f1a 0%, rgba(10, 15, 26, 0.94) 24%, rgba(14, 28, 40, 0.62) 56%, rgba(10, 15, 26, 0) 100%)',
        }}
      />

      {/* LỚP 5B (z-[10]): Khối tiêu đề & hành động — Mobile ở vùng trời 15–35%, Desktop ở chính giữa ~42% */}
      <div className="relative z-[10] w-full h-full min-h-[92svh] md:min-h-0 flex flex-col items-center justify-start pt-[15svh] pb-20 md:pt-0 md:pb-0 md:justify-center px-4 sm:px-6">
        <div className="relative w-full max-w-xl lg:max-w-2xl md:-translate-y-[5%]">
          {/* Phía sau tiêu đề: radial-gradient rgba(10, 15, 26, 0.64) mờ dần ra ngoài để chữ & nút luôn đạt tương phản >= 4.5:1 kể cả khi nét vòng chạy qua sau chữ */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-8 -inset-y-8 md:-inset-x-16 md:-inset-y-12 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(10, 15, 26, 0.64) 0%, rgba(10, 15, 26, 0.38) 50%, rgba(10, 15, 26, 0) 78%)',
            }}
          />
          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </section>
  );
}
