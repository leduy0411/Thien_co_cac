import type { SVGProps } from 'react';

/**
 * Đèn lồng cung đình cổ phong treo ở thanh tiêu đề, đung đưa nhẹ bằng CSS transform.
 */
export function LanternSvg({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 40 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <line x1="20" y1="0" x2="20" y2="10" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M13 10H27L25 14H15L13 10Z"
        fill="var(--metal)"
        stroke="var(--metal)"
        strokeWidth="1"
      />
      <ellipse
        cx="20"
        cy="27"
        rx="12.5"
        ry="14"
        fill="var(--accent-primary)"
        stroke="var(--metal)"
        strokeWidth="1.4"
      />
      <ellipse
        cx="20"
        cy="27"
        rx="6.5"
        ry="13.5"
        stroke="var(--metal)"
        strokeOpacity="0.65"
        strokeWidth="0.9"
      />
      <line
        x1="20"
        y1="13"
        x2="20"
        y2="41"
        stroke="var(--metal)"
        strokeOpacity="0.7"
        strokeWidth="0.9"
      />
      <path
        d="M15 40H25L27 44H13L15 40Z"
        fill="var(--metal)"
        stroke="var(--metal)"
        strokeWidth="1"
      />
      <circle cx="20" cy="47.5" r="1.8" fill="var(--metal)" />
      <line x1="18" y1="49.5" x2="17" y2="61" stroke="var(--accent-primary)" strokeWidth="1.1" />
      <line x1="20" y1="49.5" x2="20" y2="63" stroke="var(--metal)" strokeWidth="1.1" />
      <line x1="22" y1="49.5" x2="23" y2="61" stroke="var(--accent-primary)" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * 4 góc trang trí mây tường vân bằng mask tuong-van.webp (opacity 0.3, tô màu --jade).
 * Thay thế hoàn toàn các họa tiết SVG góc vẽ tay trước đây.
 */
export function LacquerCorners({ inset = 6 }: { inset?: number }) {
  const offset = `${inset}px`;
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none tuong-van-mask absolute w-7 h-5 opacity-30"
        style={{ top: offset, left: offset }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none tuong-van-mask absolute w-7 h-5 opacity-30 scale-x-[-1]"
        style={{ top: offset, right: offset }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none tuong-van-mask absolute w-7 h-5 opacity-30 scale-y-[-1]"
        style={{ bottom: offset, left: offset }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none tuong-van-mask absolute w-7 h-5 opacity-30 scale-[-1]"
        style={{ bottom: offset, right: offset }}
      />
    </>
  );
}

/**
 * Đường phân cách giữa các khu vực:
 * nét bút mực ngang trích từ net-muc.webp ở giữa, hai bên điểm xuyết mây tường vân tuong-van.webp (tô --jade, opacity 0.3).
 */
export function OrnateDivider({ className = '' }: { className?: string }) {
  return (
    <div
      role="separator"
      aria-hidden="true"
      className={`pointer-events-none w-full py-1.5 flex items-center justify-center gap-3 ${className}`}
    >
      <span className="tuong-van-mask shrink-0 w-9 h-6 opacity-30" />
      <div className="ink-brush-divider flex-1" />
      <span className="tuong-van-mask shrink-0 w-9 h-6 opacity-30 scale-x-[-1]" />
    </div>
  );
}

/**
 * Bộ lọc SVG tĩnh duy nhất cho viền ấn triện hơi nham nhở như dấu mộc thật (đặt 1 lần trong layout).
 */
export function SealRoughFilterDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
    >
      <defs>
        <filter id="tcc-seal-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
