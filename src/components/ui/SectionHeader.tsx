import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { VerticalHanWatermark } from '@/components/east/VerticalHanWatermark';

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  /** Chữ Hán trang trí làm lớp nền position absolute (opacity <= 0.08, không chiếm bố cục) */
  hanWatermark?: string;
  className?: string;
  headingAs?: 'h1' | 'h2' | 'h3';
}

/**
 * Đầu khu vực chuẩn hóa toàn site:
 * - Hàng flex justify-between items-end trên desktop; mobile link xuống dòng dưới tiêu đề.
 * - KHÔNG bao giờ viết dọc chữ Việt/Latin; chữ Hán nền đặt position absolute, aria-hidden.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  actionHref,
  actionLabel,
  hanWatermark,
  className = '',
  headingAs = 'h2',
}: SectionHeaderProps) {
  const HeadingTag = headingAs;

  return (
    <div className={`relative mb-8 sm:mb-10 ${className}`}>
      {hanWatermark ? (
        <VerticalHanWatermark
          han={hanWatermark}
          className="-top-6 right-0 opacity-[0.06]"
        />
      ) : null}

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          {eyebrow ? <p className="tcc-eyebrow">{eyebrow}</p> : null}
          <HeadingTag className="type-h2 font-bold text-moon">
            {title}
          </HeadingTag>
          {description ? (
            <p className="type-small text-text-muted">{description}</p>
          ) : null}
        </div>

        {actionHref && actionLabel ? (
          <Link
            href={actionHref}
            className="touch-target inline-flex items-center gap-2 text-sm text-jade hover:text-moon underline underline-offset-4 transition-colors shrink-0 self-start sm:self-end"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
