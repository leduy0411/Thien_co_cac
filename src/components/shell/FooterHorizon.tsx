'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useState } from 'react';
import { PauseWhenOffscreen } from '@/components/motion/PauseWhenOffscreen';

interface IChingHorizonQuote {
  han: string;
  viet: string;
}

/**
 * 10 câu Đại Tượng Kinh Dịch ngắn (mặc định cố định câu đầu tiên khi SSR để tránh lệch hydration).
 */
const HORIZON_QUOTES: readonly IChingHorizonQuote[] = [
  {
    han: '天行健，君子以自強不息',
    viet: 'Trời vận hành mạnh mẽ, người quân tử lấy đó mà không ngừng tự cường.',
  },
  {
    han: '地勢坤，君子以厚德載物',
    viet: 'Thế đất rộng dày, người quân tử lấy đức dày mà nâng đỡ vạn vật.',
  },
  {
    han: '地中有山，謙；君子以裒多益寡',
    viet: 'Trong đất ẩn núi là tượng Khiêm; người quân tử bớt chỗ thừa, bù chỗ thiếu để giữ cân bằng.',
  },
  {
    han: '天地交，泰；后以財成天地之道',
    viet: 'Trời đất giao hòa là tượng Thái; thuận theo lẽ tự nhiên mà điều hòa vạn sự hanh thông.',
  },
  {
    han: '火在天上，大有；君子以遏惡揚善',
    viet: 'Lửa sáng trên trời là tượng Đại Hữu; người quân tử ngăn điều ác, nêu điều thiện mà thuận mệnh trời.',
  },
  {
    han: '雲雷屯，君子以經綸',
    viet: 'Mây sấm tụ hội buổi sơ khai; người quân tử lấy đó mà sắp đặt cơ đồ, gỡ rối từng mối.',
  },
  {
    han: '明兩作，離；大人以繼明照于四方',
    viet: 'Hai ánh sáng nối tiếp nhau bừng lên; bậc đại nhân giữ đức minh triết soi chiếu bốn phương.',
  },
  {
    han: '山下出泉，蒙；君子以果行育德',
    viet: 'Dưới núi tuôn ra dòng suối trong; người quân tử hành xử quả quyết để bồi dưỡng đức hạnh.',
  },
  {
    han: '澤無水，困；君子以致命遂志',
    viet: 'Đầm cạn nước là lúc gian nan; người quân tử vẫn giữ vững tâm chí mà không lung lay.',
  },
  {
    han: '水在火上，既濟；君子以思患而豫防之',
    viet: 'Nước ở trên lửa là việc đã thành; người quân tử luôn nghĩ trước điều lo mà phòng bị từ sớm.',
  },
];

const CLOUD_TILES = [false, true, false, true] as const;

/**
 * "Chân Trời Núi Sương" đặt giữa nội dung cuối trang và Footer:
 * - Câu Đại Tượng Kinh Dịch ở giữa với hai nét bút mực ngang (net-muc.webp, --jade opacity 0.4) ở hai bên.
 * - Dải núi xa (hero-2-nui-xa.webp, multiply, opacity 0.6) cao 140px mobile / 220px desktop,
 *   mờ đỉnh trên và hòa liền vào --bg ở đáy.
 * - Lớp mây hero-5-may.webp (screen, opacity 0.25) trôi chậm 90s phía trước núi;
 *   tự dừng khi ra khỏi màn hình, tab ẩn hoặc bật prefers-reduced-motion.
 */
export function FooterHorizon() {
  const [quoteIdx, setQuoteIdx] = useState<number>(0);
  const [revealed, setRevealed] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pref = document.documentElement.dataset.motion;
    const osReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Bật giảm chuyển động: giữ nguyên câu mặc định, không chuyển động đổi câu
    if (pref === 'off' || (pref !== 'on' && osReduced)) {
      return;
    }

    const nextIdx = Math.floor(Math.random() * HORIZON_QUOTES.length);
    if (nextIdx === 0) return;

    let showTimer: number | null = null;
    const fadeTimer = window.setTimeout(() => {
      setRevealed(false);
      showTimer = window.setTimeout(() => {
        setQuoteIdx(nextIdx);
        setRevealed(true);
      }, 220);
    }, 120);

    return () => {
      window.clearTimeout(fadeTimer);
      if (showTimer !== null) window.clearTimeout(showTimer);
    };
  }, []);

  const quote = HORIZON_QUOTES[quoteIdx] ?? HORIZON_QUOTES[0];

  return (
    <div className="relative w-full overflow-hidden pt-10 sm:pt-14">
      {/* 1. Câu Kinh Dịch đặt giữa phía trên dải núi, hai bên có nét bút mực ngang (--jade, opacity 0.4) */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pb-4 sm:pb-6">
        <div className="flex items-center justify-center gap-4 sm:gap-7">
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block ink-stroke-bold w-24 md:w-36 h-3 bg-jade opacity-40 shrink-0"
          />

          <figure
            className="text-center space-y-2 max-w-2xl transition-opacity duration-500"
            style={{ opacity: revealed ? 1 : 0 }}
          >
            <blockquote
              lang="zh-Hant"
              className="font-han text-[20px] sm:text-[24px] tracking-[0.2em] text-moon leading-relaxed [text-shadow:0_2px_12px_rgba(5,8,15,0.9)]"
            >
              {quote.han}
            </blockquote>
            <figcaption className="font-heading italic text-[15px] sm:text-base text-text-muted leading-relaxed">
              “{quote.viet}”
            </figcaption>
          </figure>

          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block ink-stroke-bold w-24 md:w-36 h-3 bg-jade opacity-40 scale-x-[-1] shrink-0"
          />
        </div>

        {/* Nét mực nhỏ gọn thay thế trên mobile hẹp để không bóp chữ */}
        <div
          aria-hidden="true"
          className="pointer-events-none sm:hidden flex justify-center mt-3"
        >
          <span className="ink-stroke-bold block w-36 h-2.5 bg-jade opacity-40" />
        </div>
      </div>

      {/* 2. Dải núi sương rộng 100%, cao 140px mobile / 220px desktop, liền mạch xuống nền --bg của Footer */}
      <PauseWhenOffscreen
        label="FooterHorizon"
        rootMargin="100px 0px"
        className="pointer-events-none relative w-full h-[140px] md:h-[220px] overflow-hidden -mt-4 sm:-mt-6"
      >
        {/* Ánh sương đêm lam dịu phía sau dải núi để bóng núi multiply hiện nét tự nhiên, không lộ đường cắt */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 85% at 50% 82%, rgba(46, 125, 115, 0.24) 0%, rgba(18, 27, 42, 0.34) 48%, rgba(10, 15, 26, 0) 80%)',
          }}
        />

        {/* Lớp núi xa: hero-2-nui-xa.webp, multiply, opacity 0.6, mask mềm mép trên & đổ về --bg ở đáy */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            mixBlendMode: 'multiply',
            opacity: 0.6,
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, #000 30%, #000 78%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, #000 30%, #000 78%, transparent 100%)',
          }}
        >
          <img
            src="/images/hero-2-nui-xa.webp"
            alt=""
            width={1600}
            height={533}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-bottom select-none"
          />
        </div>

        {/* Lớp mây trôi ngang chậm 90s phía trước núi: hero-5-may.webp, screen, opacity 0.25 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[85%] overflow-hidden"
          style={{
            mixBlendMode: 'screen',
            opacity: 0.25,
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, #000 28%, #000 76%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, #000 28%, #000 76%, transparent 100%)',
          }}
        >
          <div className="flex w-[400%] h-full animate-cloud-ribbon-90s">
            {CLOUD_TILES.map((flipped, idx) => (
              <div
                key={idx}
                className="relative w-[calc(25%+1px)] -mr-px h-full shrink-0"
              >
                <img
                  src="/images/hero-5-may.webp"
                  alt=""
                  width={1440}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center select-none"
                  style={flipped ? { transform: 'scaleX(-1)' } : undefined}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Chuyển sắc đổ dần về đúng màu --bg (#0A0F1A) ở đáy để nối liền mạch xuống Footer không có đường cắt */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%]"
          style={{
            background:
              'linear-gradient(to top, #0a0f1a 0%, rgba(10, 15, 26, 0.92) 32%, rgba(10, 15, 26, 0.45) 68%, rgba(10, 15, 26, 0) 100%)',
          }}
        />
      </PauseWhenOffscreen>
    </div>
  );
}
