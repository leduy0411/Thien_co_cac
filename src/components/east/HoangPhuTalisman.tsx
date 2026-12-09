'use client';

import React from 'react';
import Image from 'next/image';

export interface TalismanLineSlot {
  /** Vị trí hào từ 1 (Sơ hào, dưới cùng) đến 6 (Thượng hào, trên cùng) */
  position: 1 | 2 | 3 | 4 | 5 | 6;
  /** 1 = Hào Dương (nét liền), 0 = Hào Âm (nét đứt) */
  bit: 0 | 1;
  /** Hào động (6 = Lão Âm, 9 = Lão Dương) tô đỏ chu sa */
  isMoving: boolean;
}

const POSITION_SHORT_LABELS: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: 'Sơ',
  2: 'Nhị',
  3: 'Tam',
  4: 'Tứ',
  5: 'Ngũ',
  6: 'Thượng',
};

/**
 * Nét cọ mực đậm đều dày 12px, KHÔNG mờ dần ở hai đầu, chỉ giữ độ nhám nhẹ của đầu bút lông.
 */
function BrushLineBar({
  color,
  heightPx = 12,
}: {
  color: string;
  heightPx?: number;
}) {
  return (
    <svg
      viewBox="0 0 120 14"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block w-full shrink-0"
      style={{ height: `${heightPx}px` }}
    >
      <path
        d="M5 2.2 L1.5 4.2 L4.2 6.8 L1 9.6 L5.2 12.1 L114.8 12.4 L118.8 10.2 L115.6 7.3 L118.4 4.1 L114.6 1.8 Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Lá phù Hoàng Phù (/images/hoang-phu.webp — 640x960, tỉ lệ 2:3, viền đỏ mép cháy):
 * - Lá phù chính: 266x400px mobile / 333x500px desktop (tối dịu 0.88, chỉ giữ drop-shadow mềm theo mép lá phù).
 * - Tên hào (Thượng..Sơ) mực #1C1B22 cỡ 15–16px nằm trực tiếp trên giấy ở lề trái bên trong khung đỏ.
 * - Nét hào dày 12px đồng đều, ít nhám ở hai đầu; hào động tô --cinnabar đậm kèm ký hiệu ○ / × ngay bên phải nét trong khung đỏ.
 * - Ô đánh dấu hào đang chọn / hào nên đọc chỉ ôm vừa lòng lá phù (viền 1.5px --jade, nền --jade 10%).
 * - Các huy hiệu "động" và "Hào nên đọc" xếp thành một cột riêng ngay bên phải mép lá phù, thẳng hàng từng hào.
 * - Biến thể Quẻ Biến (`variant="changed"`): tỷ lệ 65% so với lá chính, chữ ≥ 12px và chấm --jade ở các hào đã biến.
 */
export function HoangPhuTalisman({
  lines,
  ignited = false,
  pulseKey = 'init',
  compact = false,
  variant,
  interactive = false,
  selectedPosition = null,
  recommendedPosition = null,
  changedPositions = [],
  onSelectLine,
}: {
  lines: ReadonlyArray<TalismanLineSlot>;
  ignited?: boolean;
  pulseKey?: string;
  compact?: boolean;
  variant?: 'default' | 'compact' | 'changed';
  interactive?: boolean;
  selectedPosition?: 1 | 2 | 3 | 4 | 5 | 6 | null;
  recommendedPosition?: 1 | 2 | 3 | 4 | 5 | 6 | null;
  /** Các vị trí hào đã đổi ở Quẻ Biến (hiện chấm tròn --jade bên phải) */
  changedPositions?: ReadonlyArray<1 | 2 | 3 | 4 | 5 | 6>;
  onSelectLine?: (position: 1 | 2 | 3 | 4 | 5 | 6) => void;
}) {
  const mode = variant ?? (compact ? 'compact' : 'default');
  const byPosition = new Map<number, TalismanLineSlot>();
  for (const l of lines) {
    byPosition.set(l.position, l);
  }
  const changedSet = new Set<number>(changedPositions);
  const orderedPositions = [6, 5, 4, 3, 2, 1] as const;

  const isChangedMini = mode === 'changed';
  const isCompactMode = mode === 'compact';

  const talismanFilter = ignited
    ? 'brightness(0.88) saturate(0.85) drop-shadow(0 0 12px rgba(111, 211, 193, 0.24)) drop-shadow(0 6px 14px rgba(227, 199, 122, 0.18))'
    : 'brightness(0.88) saturate(0.85) drop-shadow(0 0 8px rgba(111, 211, 193, 0.15)) drop-shadow(0 8px 16px rgba(5, 8, 15, 0.72))';

  // --- Biến thể nhỏ: Quẻ Biến (~65–67% lá chính) hoặc Bàn gieo từng bước ---
  if (isChangedMini || isCompactMode) {
    const imgSizeClass = isChangedMini
      ? 'w-[196px] h-[294px] sm:w-[224px] sm:h-[336px]'
      : 'w-[187px] h-[280px] sm:w-[220px] sm:h-[330px]';
    const barHeight = isChangedMini ? 8 : 10;

    return (
      <div
        className={`relative flex items-center justify-center shrink-0 select-none ${imgSizeClass}`}
      >
        <div
          className="relative z-10 w-full h-full aspect-[2/3]"
          style={{ filter: talismanFilter }}
        >
          <Image
            src="/images/hoang-phu.webp"
            alt={
              isChangedMini
                ? 'Lá phù Quẻ Biến hiển thị sáu hào Kinh Dịch'
                : 'Lá phù Hoàng Phù đang khắc hào'
            }
            fill
            loading="eager"
            sizes={
              isChangedMini
                ? '(max-width: 640px) 200px, 230px'
                : '(max-width: 640px) 190px, 230px'
            }
            className="object-contain pointer-events-none"
          />
        </div>

        {/* Vùng 6 hào nằm trọn BÊN TRONG khung đỏ [32.5%..69.5%] */}
        <div
          role="img"
          aria-label={`Lá phù hiển thị ${lines.length} trên 6 hào Kinh Dịch`}
          className="pointer-events-none absolute left-[32%] right-[30%] top-[10.5%] bottom-[10.5%] z-20 flex flex-col justify-between py-1"
        >
          {orderedPositions.map((pos) => {
            const slot = byPosition.get(pos);
            const isChangedLine = isChangedMini && changedSet.has(pos);
            const strokeColor = slot?.isMoving ? '#b3261e' : '#1c1b22';

            return (
              <div
                key={`${pulseKey}-mini-${pos}`}
                className="relative flex items-center h-[14%] px-0.5 gap-1.5"
              >
                <span className="font-heading text-[12px] leading-none tracking-[-0.03em] font-bold text-[#1c1b22] shrink-0 w-[39px] sm:w-[43px] text-left">
                  {POSITION_SHORT_LABELS[pos]}
                </span>

                <span className="flex-1 flex items-center justify-center min-w-0">
                  {slot ? (
                    <span className="w-full flex items-center justify-between animate-hex-ink">
                      {slot.bit === 1 ? (
                        <BrushLineBar color={strokeColor} heightPx={barHeight} />
                      ) : (
                        <>
                          <span className="w-[42%]">
                            <BrushLineBar color={strokeColor} heightPx={barHeight} />
                          </span>
                          <span className="w-[42%]">
                            <BrushLineBar color={strokeColor} heightPx={barHeight} />
                          </span>
                        </>
                      )}
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="block w-3/4 h-[2px] rounded-full bg-[#4a341b]/25"
                    />
                  )}
                </span>

                {/* Chấm nhỏ màu --jade đánh dấu hào đã biến đổi ở Quẻ Biến */}
                {isChangedMini ? (
                  <span className="w-2.5 flex items-center justify-center shrink-0">
                    {isChangedLine ? (
                      <span
                        title={`Hào ${pos} đã biến`}
                        className="block w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-jade border border-[#0a0f1a]/60 shadow-[0_0_8px_rgba(111,211,193,0.9)]"
                      />
                    ) : null}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- Biến thể chính: Bảng Quẻ Tương Tác (Quẻ Chủ) ---
  // Khung ngoài giữ gọn 282px mobile (<= 287px trong ScrollCard) và 376px desktop;
  // Dịch ảnh hơi sang trái để bỏ bớt khoảng trống trong suốt thừa bên trái, đặt cột nhãn "động" / "Hào nên đọc" sát ngay mép phải lá phù.
  return (
    <div className="relative flex items-stretch shrink-0 select-none w-[284px] sm:w-[376px] h-[400px] sm:h-[500px]">
      {/* Vùng lá phù 2:3 đặt gọn bên trái (lòng giấy 23%..77% khớp với khung chọn 182px/236px) */}
      <div className="relative w-[178px] sm:w-[238px] h-full shrink-0 overflow-visible">
        {/* Cột linh quang --jade giáng xuống khi hoàn tất 6 hào */}
        {ignited ? (
          <div
            key={`beam-${pulseKey}`}
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -bottom-3 left-1/2 -translate-x-1/2 w-[110%] z-20 animate-jade-beam"
          >
            <div
              className="w-full h-full"
              style={{
                background:
                  'linear-gradient(180deg, rgba(111, 211, 193, 0) 0%, rgba(111, 211, 193, 0.28) 22%, rgba(232, 238, 242, 0.34) 50%, rgba(111, 211, 193, 0.22) 82%, rgba(111, 211, 193, 0) 100%)',
                maskImage:
                  'linear-gradient(90deg, transparent 0%, #000 38%, #000 62%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(90deg, transparent 0%, #000 38%, #000 62%, transparent 100%)',
              }}
            />
          </div>
        ) : null}

        {/* Ảnh lá phù giữ đúng tỉ lệ 2:3 (266x400 mobile, 333x500 desktop), căn giữa đúng khung chọn */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[266px] h-[400px] sm:w-[333px] sm:h-[500px] z-10 aspect-[2/3]"
          style={{ filter: talismanFilter }}
        >
          <Image
            src="/images/hoang-phu.webp"
            alt="Lá phù Hoàng Phù khắc sáu hào Kinh Dịch"
            fill
            loading="eager"
            sizes="(max-width: 640px) 270px, 340px"
            className="object-contain pointer-events-none"
          />
        </div>
      </div>

      {/* Lớp tương tác 6 hàng hào xếp từ Hào 6 xuống Hào 1 */}
      <div
        role={interactive ? 'group' : 'img'}
        aria-label={
          interactive
            ? 'Bảng sáu hào Kinh Dịch tương tác, bấm từng hào để mở lời giải'
            : `Lá phù hiển thị ${lines.length} trên 6 hào Kinh Dịch`
        }
        className="absolute inset-0 top-[9.5%] bottom-[9.5%] z-20 flex flex-col justify-between"
      >
        {orderedPositions.map((pos) => {
          const slot = byPosition.get(pos);
          const delayMs = ignited ? (pos - 1) * 110 : 0;
          const isSelected = interactive && selectedPosition === pos;
          const isRecommended = recommendedPosition === pos;
          const isClickable = Boolean(interactive && onSelectLine && slot);

          const polarityWord = slot?.bit === 1 ? 'dương' : 'âm';
          const stateWord = slot?.isMoving ? 'động' : 'tĩnh';
          const ariaLabel = slot
            ? `Hào ${pos}, ${polarityWord}, ${stateWord}${isRecommended ? ', hào nên đọc' : ''}`
            : `Chưa gieo Hào ${pos}`;
          const strokeColor = slot?.isMoving ? '#b3261e' : '#1c1b22';

          // Khung đỏ bên trong ảnh 266x400 (trái 40px..142px, dài ~102px) và 333x500 (trái 57px..184px, dài ~127px).
          // Đặt nhãn & nét bắt đầu sát BÊN TRONG lề trái khung đỏ (pl-2.5 sm:pl-3) để tuyệt đối không đè lên viền đỏ hay nét mực.
          const interiorContent = (
            <span className="relative w-[101px] sm:w-[126px] ml-[29px] sm:ml-[34px] h-full flex items-center gap-1.5 px-0.5">
              {/* Tên hào viết trực tiếp trên giấy (KHÔNG dùng thẻ nền vàng), mực #1C1B22, cỡ 15-16px */}
              <span className="font-heading text-[15px] sm:text-[16px] leading-none font-bold text-[#1c1b22] shrink-0 w-[43px] sm:w-[50px] text-left tracking-[-0.025em]">
                {POSITION_SHORT_LABELS[pos]}
              </span>

              {/* Nét hào 12px đồng đều, chỉ có độ nhám nhẹ ở 2 đầu cọ */}
              <span className="flex-1 flex items-center justify-center h-full min-w-0">
                {slot ? (
                  <span
                    className="w-full h-full flex items-center justify-center animate-hex-ink"
                    style={{ animationDelay: `${delayMs}ms` }}
                  >
                    <span
                      className={`w-full flex items-center justify-between ${
                        slot.isMoving ? 'animate-moving-pulse' : ''
                      }`}
                    >
                      {slot.bit === 1 ? (
                        <BrushLineBar color={strokeColor} heightPx={12} />
                      ) : (
                        <>
                          <span className="w-[42%]">
                            <BrushLineBar color={strokeColor} heightPx={12} />
                          </span>
                          <span className="w-[42%]">
                            <BrushLineBar color={strokeColor} heightPx={12} />
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="block w-full h-[2px] rounded-full bg-[#4a341b]/25"
                  />
                )}
              </span>

              {/* Ký hiệu động ○ / × nằm NGAY BÊN PHẢI nét, vẫn bên trong khung đỏ */}
              {slot?.isMoving ? (
                <span
                  aria-hidden="true"
                  className="shrink-0 w-[11px] sm:w-[13px] text-center text-[13px] sm:text-[14px] leading-none font-bold text-[#b3261e] animate-moving-pulse"
                >
                  {slot.bit === 1 ? '○' : '×'}
                </span>
              ) : null}
            </span>
          );

          const interiorBoxClass = `relative flex items-center w-[150px] sm:w-[186px] mx-[14px] sm:mx-[26px] h-full rounded-[6px] transition-colors duration-200 ${
            isSelected
              ? 'border-[1.5px] border-jade bg-jade/10'
              : isRecommended
                ? 'border-[1.5px] border-jade/60 bg-jade/10 group-hover:border-jade'
                : isClickable
                  ? 'border-[1.5px] border-transparent group-hover:border-jade/65 group-hover:bg-jade/10'
                  : 'border-[1.5px] border-transparent'
          }`;

          const rightBadgesColumn = (
            <span className="flex-1 flex flex-col items-start justify-center gap-1 pl-1.5 sm:pl-2 min-w-0">
              {slot?.isMoving ? (
                <span className="inline-flex items-center rounded border border-cinnabar/75 bg-[#0a0f1a]/92 px-2 py-0.5 text-[11px] sm:text-xs font-semibold leading-none text-cinnabar-text whitespace-nowrap shadow-[0_2px_6px_rgba(5,8,15,0.55)]">
                  động
                </span>
              ) : null}

              {isRecommended ? (
                <span className="inline-flex items-center rounded border border-jade/75 bg-[#0d1f26]/95 px-2 py-0.5 text-[10.5px] sm:text-[11px] font-semibold leading-none text-jade whitespace-nowrap shadow-[0_2px_6px_rgba(5,8,15,0.55)]">
                  Hào nên đọc
                </span>
              ) : null}
            </span>
          );

          if (isClickable) {
            return (
              <button
                key={`${pulseKey}-pos-${pos}-${slot ? `${slot.bit}-${slot.isMoving}` : 'empty'}`}
                type="button"
                onClick={() => onSelectLine?.(pos)}
                aria-label={ariaLabel}
                aria-pressed={isSelected}
                className="group w-full h-[14.5%] flex items-center text-left cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade"
              >
                <span className={interiorBoxClass}>{interiorContent}</span>
                {rightBadgesColumn}
              </button>
            );
          }

          return (
            <div
              key={`${pulseKey}-pos-${pos}-${slot ? `${slot.bit}-${slot.isMoving}` : 'empty'}`}
              className="w-full h-[14.5%] flex items-center"
            >
              <span className={interiorBoxClass}>{interiorContent}</span>
              {rightBadgesColumn}
            </div>
          );
        })}
      </div>
    </div>
  );
}
