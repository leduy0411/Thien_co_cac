import React from 'react';
import { SealStamp, type SealStampProps } from '@/components/east/SealStamp';

export type SealProps = SealStampProps & {
  /** Gắn vào góc trên-phải hoặc góc dưới-phải của phần tử cha có position: relative */
  attach?: 'inline' | 'top-right' | 'bottom-right';
};

/**
 * Ấn triện chuẩn hóa (không cắt chữ, chữ dùng --cinnabar-text, đóng dấu 0.55s,
 * luôn gắn cùng thành phần chủ thể chứ không lơ lửng độc lập).
 */
export function Seal({ attach = 'inline', className = '', ...rest }: SealProps) {
  if (attach === 'top-right') {
    return (
      <span
        className={`pointer-events-none absolute -top-3 -right-3 -rotate-4 z-20 ${className}`}
      >
        <SealStamp {...rest} />
      </span>
    );
  }
  if (attach === 'bottom-right') {
    return (
      <span
        className={`pointer-events-none absolute -bottom-3 -right-2 -rotate-4 z-20 ${className}`}
      >
        <SealStamp {...rest} />
      </span>
    );
  }
  return <SealStamp className={className} {...rest} />;
}
