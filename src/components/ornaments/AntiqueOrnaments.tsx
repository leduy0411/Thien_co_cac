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
      {/* Dây treo */}
      <line x1="20" y1="0" x2="20" y2="10" stroke="currentColor" strokeWidth="1.4" />
      {/* Nắp đồng trên */}
      <path
        d="M13 10H27L25 14H15L13 10Z"
        fill="var(--metal)"
        stroke="var(--metal)"
        strokeWidth="1"
      />
      {/* Thân đèn lồng chu sa */}
      <ellipse
        cx="20"
        cy="27"
        rx="12.5"
        ry="14"
        fill="var(--accent-primary)"
        stroke="var(--metal)"
        strokeWidth="1.4"
      />
      {/* Nan đèn */}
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
      {/* Đế đồng dưới */}
      <path
        d="M15 40H25L27 44H13L15 40Z"
        fill="var(--metal)"
        stroke="var(--metal)"
        strokeWidth="1"
      />
      {/* Ngọc bội & tua rua */}
      <circle cx="20" cy="47.5" r="1.8" fill="var(--metal)" />
      <line x1="18" y1="49.5" x2="17" y2="61" stroke="var(--accent-primary)" strokeWidth="1.1" />
      <line x1="20" y1="49.5" x2="20" y2="63" stroke="var(--metal)" strokeWidth="1.1" />
      <line x1="22" y1="49.5" x2="23" y2="61" stroke="var(--accent-primary)" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * Hoa gió / Kim chỉ độ đồng thau Phương Tây.
 */
export function CompassRoseSvg({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="24" cy="24" r="20" stroke="var(--metal)" strokeWidth="1.2" strokeOpacity="0.7" />
      <circle
        cx="24"
        cy="24"
        r="15"
        stroke="var(--metal)"
        strokeWidth="0.8"
        strokeDasharray="2 2.5"
        strokeOpacity="0.6"
      />
      {/* 4 mũi phụ */}
      <path
        d="M24 24L33 15L27 24L33 33L24 27L15 33L21 24L15 15L24 21Z"
        stroke="var(--metal)"
        strokeWidth="0.9"
        fill="var(--accent-primary)"
        fillOpacity="0.3"
      />
      {/* 4 mũi chính */}
      <path
        d="M24 3L27.2 20.8L45 24L27.2 27.2L24 45L20.8 27.2L3 24L20.8 20.8L24 3Z"
        fill="var(--metal)"
        fillOpacity="0.22"
        stroke="var(--metal)"
        strokeWidth="1.2"
      />
      <circle cx="24" cy="24" r="2.8" fill="var(--metal)" />
    </svg>
  );
}

/**
 * Lôi văn góc khung Phương Đông.
 */
export function FretCornerSvg({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M2 34V2H34M7 29V7H29M7 18H18V7M13 13H18"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  );
}

/**
 * Khung Cartouche thiên văn góc Phương Tây.
 */
export function CartoucheCornerSvg({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M2 34V12C2 6.477 6.477 2 12 2H34"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M7 30V13C7 9.686 9.686 7 13 7H30"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.7"
      />
      <circle cx="11" cy="11" r="2" fill="currentColor" />
    </svg>
  );
}

/**
 * Mây cuộn phân cách tiêu đề Phương Đông.
 */
export function CloudDividerSvg({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 180 20"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <line x1="4" y1="10" x2="62" y2="10" stroke="currentColor" strokeOpacity="0.45" />
      <path
        d="M68 12C68 8.5 71 6 74.5 6C77 6 79 7.4 80 9.5C81.2 6.2 84.5 4 88.5 4C93.5 4 97.5 8 97.5 13C97.5 15.2 95.8 16.5 93.8 16.5C91.8 16.5 90.4 15 90.4 13.3C90.4 11.8 91.6 10.6 93 10.6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M112 12C112 8.5 109 6 105.5 6C103 6 101 7.4 100 9.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line x1="118" y1="10" x2="176" y2="10" stroke="currentColor" strokeOpacity="0.45" />
    </svg>
  );
}
