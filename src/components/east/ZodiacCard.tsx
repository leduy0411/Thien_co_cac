import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { ZodiacCardSlice } from '@/lib/east-data';
import { NGU_HANH_LABELS } from '@/components/east/EastScrollPrimitives';

const ZODIAC_IMAGE_SLUG_MAP: Record<string, string> = {
  ty: 'ty',
  suu: 'suu',
  dan: 'dan',
  mao: 'mao',
  thin: 'thin',
  ti: 'ty-ran',
  ngo: 'ngo',
  mui: 'mui',
  than: 'than',
  dau: 'dau',
  tuat: 'tuat',
  hoi: 'hoi',
};

const ZODIAC_BRIEF_MOTTOS = [
  'Cơ trí linh hoạt, nhạy bén thời cuộc và khai mở chu kỳ mới.',
  'Điềm đạm kiên trì, bền bỉ gầy dựng nền tảng vững chắc.',
  'Cương nghị tiên phong, giàu khí phách và bản lĩnh dẫn lối.',
  'Tinh tế ôn hòa, khéo léo dung hòa các mối quan hệ xung quanh.',
  'Hùng khí vươn xa, giàu chí lớn và sức khai phá mạnh mẽ.',
  'Thâm trầm sắc bén, mưu lược kín đáo và trực giác sâu sắc.',
  'Nhiệt huyết phóng khoáng, chủ động tiến bước và giàu năng lượng.',
  'Nhân hậu giàu tình cảm, chuộng sự hài hòa và tinh tế thẩm mỹ.',
  'Nhanh nhạy ứng biến, sáng tạo đa mưu và giỏi tháo gỡ nút thắt.',
  'Chuẩn mực minh bạch, kỷ cương sắc sảo và chú trọng hiệu quả.',
  'Trung hậu chính trực, trọng chữ tín và hết lòng vì nghĩa khí.',
  'Khoan dung phúc hậu, sống an hòa và dễ tụ hội quý nhân.',
] as const;

function formatCompactHours(hoursRange: string): string {
  const parts = hoursRange.split('–').map((s) => s.trim());
  if (parts.length === 2) {
    return `${parts[0]}–${parts[1]}`;
  }
  return hoursRange.trim();
}

export interface ZodiacCardProps {
  zodiac: ZodiacCardSlice;
  className?: string;
}

/**
 * Thẻ tạo hình 12 Con Giáp đặt trong khung Ngọc Bài (.jade-tile):
 * bo góc kiểu ngọc bội, viền --jade mờ kèm ánh ngọc dịu bên trong;
 * khi hover ảnh phóng nhẹ (scale-105), viền phát sáng --jade và lướt kiếm quang.
 */
export function ZodiacCard({ zodiac, className = '' }: ZodiacCardProps) {
  const orderNumber = zodiac.chiIndex + 1;
  const imageKey = ZODIAC_IMAGE_SLUG_MAP[zodiac.slug] ?? zodiac.slug;
  const briefMotto = ZODIAC_BRIEF_MOTTOS[zodiac.chiIndex] ?? '';
  const elementShort = NGU_HANH_LABELS[zodiac.element].replace('Hành ', '');
  const compactHours = formatCompactHours(zodiac.hoursRange);
  const titleLabel = `${orderNumber}. ${zodiac.chiName.toUpperCase()} · ${zodiac.animalName.toUpperCase()}`;

  return (
    <Link
      href={`/phuong-dong/con-giap/${zodiac.slug}`}
      className={`jade-tile sword-sheen group relative flex flex-col h-full overflow-hidden focus-visible:outline-2 focus-visible:outline-jade ${className}`}
    >
      {/* Khung tranh 12 Con Giáp đặt trong lòng Ngọc Bài, có viền ngọc khắc góc gọn gàng */}
      <div className="relative p-2 pb-0">
        <div className="relative w-full aspect-[6/5] overflow-hidden rounded-[6px_2px_6px_2px] border border-jade/25 bg-bg-deep group-hover:border-jade/65 transition-colors duration-300">
          <Image
            src={`/images/zodiac/${imageKey}.webp`}
            alt={`Tranh minh họa ${zodiac.chiName} — ${zodiac.animalName}`}
            width={436}
            height={364}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
            className="w-full h-full object-cover block transition-transform duration-500 ease-out group-hover:scale-105"
          />
          {/* Chuyển tiếp sương đêm mực lam êm xuống đáy tranh */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-surface/95 to-transparent"
          />
          {/* Góc khắc ngọc mảnh chỉ nằm trong vùng ảnh, tuyệt đối không chạm chữ bên dưới */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t border-l border-jade/55 group-hover:border-jade transition-colors duration-300"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t border-r border-jade/55 group-hover:border-jade transition-colors duration-300"
          />
        </div>
      </div>

      {/* Khối nội dung tách biệt hoàn toàn bên dưới khung ảnh (tối đa 3 cỡ chữ, thang 4/8px) */}
      <div className="flex flex-col flex-1 justify-between gap-2 p-3 sm:p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-sm sm:text-base font-bold tracking-wide uppercase text-moon group-hover:text-jade transition-colors duration-300 whitespace-nowrap">
              {titleLabel}
            </h3>
            <span className="shrink-0 px-2 py-0.5 rounded-md bg-bg-deep/85 border border-jade/22 font-body text-xs font-medium tracking-wider uppercase text-jade/90">
              {elementShort}
            </span>
          </div>

          <p className="font-body text-xs text-text-muted leading-relaxed line-clamp-2">
            {briefMotto}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-jade/14 pt-2 text-xs font-body">
          <span className="text-text-muted tabular-figures whitespace-nowrap">
            {compactHours}
          </span>
          <span className="font-medium text-jade/90 group-hover:text-jade whitespace-nowrap group-hover:translate-x-0.5 transition-all duration-300">
            Xem chi tiết →
          </span>
        </div>
      </div>
    </Link>
  );
}
