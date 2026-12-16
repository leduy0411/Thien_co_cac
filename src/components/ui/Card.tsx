import React from 'react';
import { JadePlaqueCard, type JadePlaqueCardProps } from '@/components/east/JadePlaqueCard';
import {
  HorizontalScrollBanner,
  type HorizontalScrollBannerProps,
} from '@/components/east/HorizontalScrollBanner';
import {
  LightPaperReadingBox,
  type LightPaperReadingBoxProps,
} from '@/components/east/LightPaperReadingBox';

export type CardVariant = 'default' | 'jade-plaque' | 'scroll' | 'paper';

export interface DefaultCardProps {
  variant?: 'default';
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}

export interface JadePlaqueVariantProps extends JadePlaqueCardProps {
  variant: 'jade-plaque';
}

export interface ScrollBannerVariantProps extends HorizontalScrollBannerProps {
  variant: 'scroll';
}

export interface PaperReadingVariantProps extends LightPaperReadingBoxProps {
  variant: 'paper';
}

export type CardProps =
  | DefaultCardProps
  | JadePlaqueVariantProps
  | ScrollBannerVariantProps
  | PaperReadingVariantProps;

/**
 * Thẻ nội dung hợp nhất 4 biến thể Dạ Tiên Giới:
 * - `default`: mặt phẳng mực đêm (--surface) viền hairline 1px
 * - `jade-plaque`: ngọc bài ngang (ngoc-bai-ngang.webp) cho tiêu đề/tóm tắt ngắn
 * - `scroll`: cuộn trục ngang (cuon-truc.webp) cho banner ngắn rộng
 * - `paper`: giấy ngà cổ (giay-sang.webp, chữ mực tối #1C1B22) cho vùng đọc dài yên tĩnh
 */
export function Card(props: CardProps) {
  if (props.variant === 'jade-plaque') {
    const { variant: _variant, ...rest } = props;
    void _variant;
    return <JadePlaqueCard {...rest} />;
  }
  if (props.variant === 'scroll') {
    const { variant: _variant, ...rest } = props;
    void _variant;
    return <HorizontalScrollBanner {...rest} />;
  }
  if (props.variant === 'paper') {
    const { variant: _variant, ...rest } = props;
    void _variant;
    return <LightPaperReadingBox {...rest} />;
  }

  const { children, className = '', interactive = false } = props;
  return (
    <div
      className={`tcc-panel p-5 sm:p-6 ${
        interactive
          ? 'transition-colors duration-[var(--duration-base)] hover:border-jade/40'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
