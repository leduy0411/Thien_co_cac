import React from 'react';
import type { PlanetId, ZodiacSignId } from '@/lib/engines/types';

/**
 * TODO-REVIEW: Bộ 12 glyph cung hoàng đạo và 10 glyph hành tinh tự vẽ nét SVG đơn giản
 * (chưa có SVG do người dùng cung cấp trong src/assets/glyphs/).
 * Tuyệt đối không dùng ký tự Unicode cung/hành tinh để tránh bị biến thành emoji.
 */

export function SignGlyphSvg({
  sign,
  className = 'w-5 h-5',
}: {
  sign: ZodiacSignId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-review-status="TODO-REVIEW"
      className={className}
    >
      {sign === 'aries' && (
        <path d="M12 20V10C12 6.5 9.5 4 6.5 4C4.5 4 3.5 5.5 4 7.5M12 10C12 6.5 14.5 4 17.5 4C19.5 4 20.5 5.5 20 7.5" />
      )}
      {sign === 'taurus' && (
        <>
          <circle cx="12" cy="14.5" r="5" />
          <path d="M6 5C6 8 8.5 9.5 12 9.5C15.5 9.5 18 8 18 5" />
        </>
      )}
      {sign === 'gemini' && (
        <path d="M5 5C9 6.5 15 6.5 19 5M5 19C9 17.5 15 17.5 19 19M9 6V18M15 6V18" />
      )}
      {sign === 'cancer' && (
        <>
          <circle cx="7.5" cy="9" r="3" />
          <path d="M7.5 6C12 5 16 6.5 19 9" />
          <circle cx="16.5" cy="15" r="3" />
          <path d="M16.5 18C12 19 8 17.5 5 15" />
        </>
      )}
      {sign === 'leo' && (
        <>
          <circle cx="7.5" cy="13" r="3" />
          <path d="M10 11.5C11.5 7 16 5.5 18 8C19.5 10 17 13 15.5 15.5C14.5 17 15.5 19 18 19" />
        </>
      )}
      {sign === 'virgo' && (
        <path d="M5 6V17M5 9C5 7 8 6.5 9.5 8.5V17M9.5 9C9.5 7 12.5 6.5 14 8.5V17C14 19 16 20 18.5 19M14 11C17 9 19.5 10.5 18.5 13.5C17.5 16 14 17.5 12 19.5" />
      )}
      {sign === 'libra' && (
        <path d="M4 18H20M4 14.5H8.5C7.5 13.5 7 12 7 10.5C7 7.8 9.2 5.5 12 5.5C14.8 5.5 17 7.8 17 10.5C17 12 16.5 13.5 15.5 14.5H20" />
      )}
      {sign === 'scorpio' && (
        <path d="M4 6V16M4 9C4 7 7 6.5 8.5 8.5V16M8.5 9C8.5 7 11.5 6.5 13 8.5V15.5C13 18 15 19 17.5 18L20 15.5M17.5 15.5H20V18" />
      )}
      {sign === 'sagittarius' && (
        <path d="M5 19L19 5M13 5H19V11M8 11L13 16" />
      )}
      {sign === 'capricorn' && (
        <path d="M4 7L8.5 16L13 7C14.5 9 15 13 14 16.5C13.5 18.5 16 20 18.5 18.5C20 17.5 20 15 18 14.5C16 14 15 16 16.5 18" />
      )}
      {sign === 'aquarius' && (
        <path d="M3.5 10L7 6.5L10.5 10L14 6.5L17.5 10L20.5 7M3.5 16.5L7 13L10.5 16.5L14 13L17.5 16.5L20.5 13.5" />
      )}
      {sign === 'pisces' && (
        <path d="M5.5 5C8.5 8.5 8.5 15.5 5.5 19M18.5 5C15.5 8.5 15.5 15.5 18.5 19M4.5 12H19.5" />
      )}
    </svg>
  );
}

export function PlanetGlyphSvg({
  planet,
  className = 'w-5 h-5',
}: {
  planet: PlanetId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-review-status="TODO-REVIEW"
      className={className}
    >
      {planet === 'sun' && (
        <>
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
        </>
      )}
      {planet === 'moon' && (
        <path d="M15.5 5.5C11.5 6.2 9 9.2 9 12.2C9 15.5 11.7 18.2 15.5 18.5C12.2 20.2 7.5 18.4 6.4 14.5C5.2 10.2 8.2 5.6 13.2 5C14 4.9 14.8 5.1 15.5 5.5Z" />
      )}
      {planet === 'mercury' && (
        <>
          <circle cx="12" cy="11" r="4" />
          <path d="M8.5 4.5C9.5 6.2 10.7 7 12 7C13.3 7 14.5 6.2 15.5 4.5M12 15V21M9.5 18H14.5" />
        </>
      )}
      {planet === 'venus' && (
        <>
          <circle cx="12" cy="9" r="4.5" />
          <path d="M12 13.5V21M9 17.5H15" />
        </>
      )}
      {planet === 'mars' && (
        <>
          <circle cx="10" cy="14" r="5" />
          <path d="M13.6 10.4L19 5M14.5 5H19V9.5" />
        </>
      )}
      {planet === 'jupiter' && (
        <path d="M7.5 8.5C8.5 5.5 13 5.5 13 8.5C13 11.5 8.5 13 7 15.5H17.5M14.5 6V20" />
      )}
      {planet === 'saturn' && (
        <path d="M6.5 6H12M9 4V17.5M9 11.5C11.5 9.5 15.5 10 15.5 13C15.5 15.5 13 16.5 14 19C14.5 20 16.2 20.2 17.5 19" />
      )}
      {planet === 'uranus' && (
        <>
          <circle cx="12" cy="16.5" r="3" />
          <path d="M12 13.5V4M7.5 5.5V11.5M16.5 5.5V11.5M7.5 8.5H16.5" />
        </>
      )}
      {planet === 'neptune' && (
        <path d="M6.5 6V10.5C6.5 13 9 14.5 12 14.5C15 14.5 17.5 13 17.5 10.5V6M12 4.5V20.5M9 17.5H15" />
      )}
      {planet === 'pluto' && (
        <>
          <circle cx="12" cy="8" r="3" />
          <path d="M7.5 10.5C7.5 13 9.5 14.5 12 14.5C14.5 14.5 16.5 13 16.5 10.5M12 14.5V20.5M9.5 18H14.5" />
        </>
      )}
    </svg>
  );
}
