import type { ZodiacCardSlice } from '@/lib/east-data';
import { ZodiacCard } from '@/components/east/ZodiacCard';
import { RevealStaggerItem } from '@/components/motion/RevealSection';

/**
 * Lưới 12 Con Giáp phong cách tranh sơn mài viền vàng:
 * - Desktop (lg): lưới 4 cột (4×3) thoáng rộng.
 * - Mobile / Tablet: lưới 2 cột gọn gàng, hiện nối tiếp 60ms/thẻ (tổng trễ tối đa 600ms).
 */
export function ZodiacGrid12({
  zodiacSlices,
}: {
  zodiacSlices: readonly ZodiacCardSlice[];
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
      {zodiacSlices.map((z, idx) => (
        <RevealStaggerItem key={z.slug} index={idx} className="h-full">
          <ZodiacCard zodiac={z} className="touch-target" />
        </RevealStaggerItem>
      ))}
    </div>
  );
}
