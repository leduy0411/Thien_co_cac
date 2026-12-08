'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, Copy, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import type { BatQuaiLine } from '@/lib/engines/types';
import {
  castHexagram,
  castSingleLine,
  evaluateHexagramCode,
  type EvaluatedBatQuaiDetail,
} from '@/lib/engines/bat-quai-engine';
import type { HexagramToolSlice } from '@/lib/east-data';
import { parseHexagramSearchParams } from '@/lib/params';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
  HexagramLinesSvg,
} from '@/components/east/EastScrollPrimitives';
import { ShareCard9x16Button } from '@/components/share/ShareCard9x16';

const HISTORY_STORAGE_KEY = 'tcc_gieo_que_history_v1';
const HISTORY_EVENT_NAME = 'tcc-gieo-que-history-change';

interface SavedHexagramHistoryItem {
  id: string;
  code: string;
  primaryNumber: number;
  primaryName: string;
  savedAtLabel: string;
}

let cachedRawHistory: string | null = null;
let cachedParsedHistory: readonly SavedHexagramHistoryItem[] = [];

function subscribeHistory(onChange: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  window.addEventListener('storage', onChange);
  window.addEventListener(HISTORY_EVENT_NAME, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(HISTORY_EVENT_NAME, onChange);
  };
}

function getClientHistory(): readonly SavedHexagramHistoryItem[] {
  if (typeof window === 'undefined') {
    return cachedParsedHistory;
  }
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedRawHistory) {
      return cachedParsedHistory;
    }
    cachedRawHistory = raw;
    if (!raw) {
      cachedParsedHistory = [];
      return cachedParsedHistory;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedParsedHistory = Array.isArray(parsed)
      ? (parsed.slice(0, 12) as SavedHexagramHistoryItem[])
      : [];
    return cachedParsedHistory;
  } catch {
    return cachedParsedHistory;
  }
}

function getServerHistory(): readonly SavedHexagramHistoryItem[] {
  return [];
}

function writeHistoryList(next: readonly SavedHexagramHistoryItem[]): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next.slice(0, 12)));
    window.dispatchEvent(new Event(HISTORY_EVENT_NAME));
  } catch {
    // Bỏ qua nếu trình duyệt khóa localStorage
  }
}

const LINE_NAMES = [
  'Hào Sơ (Hào 1)',
  'Hào Nhị (Hào 2)',
  'Hào Tam (Hào 3)',
  'Hào Tứ (Hào 4)',
  'Hào Ngũ (Hào 5)',
  'Hào Thượng (Hào 6)',
] as const;

function describeCoinValue(val: 6 | 7 | 8 | 9): string {
  switch (val) {
    case 6:
      return '6 · Lão Âm (Âm động ×)';
    case 7:
      return '7 · Thiếu Dương (Dương tĩnh —)';
    case 8:
      return '8 · Thiếu Âm (Âm tĩnh - -)';
    case 9:
      return '9 · Lão Dương (Dương động ○)';
  }
}

/**
 * Đồng tiền cổ lỗ vuông lật 3D bằng CSS transform rotateX/Y (chuyển về fade khi reduced-motion).
 */
function AntiqueCoin3D({
  face,
  flipCount,
  index,
}: {
  face: 2 | 3;
  flipCount: number;
  index: number;
}) {
  const isHeads = face === 3;
  const rotX = flipCount * 360 + (isHeads ? 0 : 180);
  const rotY = flipCount * 180 + index * 12;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="coin-3d-flip w-20 h-20 sm:w-24 sm:h-24 transition-transform duration-500 ease-out"
        style={{
          transform: `perspective(500px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
        }}
      >
        <svg
          viewBox="0 0 96 96"
          fill="none"
          role="img"
          aria-label={isHeads ? 'Đồng tiền mặt Ngửa (3 điểm)' : 'Đồng tiền mặt Sấp (2 điểm)'}
          className="w-full h-full"
        >
          {/* Vành đồng tròn ngoài */}
          <circle
            cx="48"
            cy="48"
            r="44"
            fill={isHeads ? '#2b2114' : '#1d1712'}
            stroke="#b08d3c"
            strokeWidth="3"
          />
          <circle
            cx="48"
            cy="48"
            r="38"
            stroke="#b08d3c"
            strokeOpacity="0.55"
            strokeWidth="1"
          />

          {/* Hoa văn phân biệt mặt Ngửa (4 vạch triện chữ cổ = Dương 3) và mặt Sấp (2 vân mây = Âm 2) */}
          {isHeads ? (
            <g stroke="#e8dcc0" strokeWidth="1.8" strokeLinecap="round">
              <path d="M44 16H52M48 13V23" />
              <path d="M44 76H52M45 81H51" />
              <path d="M15 48H24M19 43V53" />
              <path d="M72 45H81M72 51H81" />
            </g>
          ) : (
            <g stroke="#b08d3c" strokeWidth="1.6" strokeLinecap="round">
              <path d="M16 48C16 44 19 42 22 45C24 47 23 51 20 51" />
              <path d="M80 48C80 44 77 42 74 45C72 47 73 51 76 51" />
            </g>
          )}

          {/* Lỗ vuông chính giữa đặc trưng tiền cổ Đông Phương */}
          <rect
            x="36"
            y="36"
            width="24"
            height="24"
            fill="#14110f"
            stroke="#b08d3c"
            strokeWidth="2.4"
          />
        </svg>
      </div>
      <span className="text-xs font-medium text-metal">
        {isHeads ? 'Ngửa (3)' : 'Sấp (2)'}
      </span>
    </div>
  );
}

export function GieoQueClient({
  hexagramSlices,
}: {
  hexagramSlices: Readonly<Record<number, HexagramToolSlice>>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const parsedUrl = useMemo(
    () => parseHexagramSearchParams(searchParams),
    [searchParams]
  );

  // Các hào đang gieo từng bước (khi chưa đủ 6 hào trên URL)
  const [stepLines, setStepLines] = useState<BatQuaiLine[]>([]);
  const [lastCoins, setLastCoins] = useState<[2 | 3, 2 | 3, 2 | 3]>([3, 2, 3]);
  const [flipCounter, setFlipCounter] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const historyList = useSyncExternalStore(
    subscribeHistory,
    getClientHistory,
    getServerHistory
  );

  const evaluatedResult: EvaluatedBatQuaiDetail | null = useMemo(() => {
    if (parsedUrl.status === 'valid') {
      return evaluateHexagramCode(parsedUrl.q);
    }
    return null;
  }, [parsedUrl]);

  const recordToHistoryAndUrl = (detail: EvaluatedBatQuaiDetail) => {
    const slice = hexagramSlices[detail.primaryNumber];
    const now = new Date();
    const label = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')} · ${now.getDate()}/${now.getMonth() + 1}`;

    const current = getClientHistory();
    const entry: SavedHexagramHistoryItem = {
      id: `${detail.code}-${now.getTime()}`,
      code: detail.code,
      primaryNumber: detail.primaryNumber,
      primaryName: slice?.fullName ?? detail.primary.fullName,
      savedAtLabel: label,
    };

    const deduplicated = [
      entry,
      ...current.filter((item) => item.code !== detail.code),
    ].slice(0, 12);
    writeHistoryList(deduplicated);

    router.replace(`/phuong-dong/gieo-que?q=${detail.code}`, { scroll: false });
  };

  const handleTossSingleLine = () => {
    // Nếu đã có kết quả 6 hào từ trước thì bắt đầu ván mới ở hào 1
    const currentLines = evaluatedResult ? [] : stepLines;
    const nextPos = (currentLines.length + 1) as 1 | 2 | 3 | 4 | 5 | 6;
    const line = castSingleLine(nextPos);

    if (line.coins) {
      setLastCoins(line.coins);
    }
    setFlipCounter((c) => c + 1);

    const updated = [...currentLines, line];
    if (updated.length === 6) {
      const code = updated.map((l) => String(l.value)).join('');
      const detail = evaluateHexagramCode(
        code,
        updated.map((l) => l.coins)
      );
      setStepLines([]);
      recordToHistoryAndUrl(detail);
    } else {
      if (evaluatedResult) {
        router.replace('/phuong-dong/gieo-que', { scroll: false });
      }
      setStepLines(updated);
    }
  };

  const handleQuickCastAll = () => {
    const detail = castHexagram();
    const topCoins = detail.lines[5].coins ?? [3, 3, 2];
    setLastCoins(topCoins);
    setFlipCounter((c) => c + 1);
    setStepLines([]);
    recordToHistoryAndUrl(detail);
  };

  const handleReset = () => {
    setStepLines([]);
    router.replace('/phuong-dong/gieo-que', { scroll: false });
  };

  const handleCopyShareLink = async () => {
    if (!evaluatedResult || typeof window === 'undefined') {
      return;
    }
    const url = `${window.location.origin}/chia-se/gieo-que?q=${evaluatedResult.code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua nếu clipboard bị chặn
    }
  };

  const handleDeleteOneHistory = (id: string) => {
    const next = historyList.filter((item) => item.id !== id);
    writeHistoryList(next);
  };

  const handleClearAllHistory = () => {
    writeHistoryList([]);
  };

  const primarySlice = evaluatedResult
    ? hexagramSlices[evaluatedResult.primaryNumber]
    : null;
  const nuclearSlice = evaluatedResult
    ? hexagramSlices[evaluatedResult.nuclearNumber]
    : null;
  const changedSlice =
    evaluatedResult && evaluatedResult.changedNumber !== null
      ? hexagramSlices[evaluatedResult.changedNumber]
      : null;

  return (
    <div className="space-y-8">
      {parsedUrl.status === 'invalid' ? (
        <div
          role="alert"
          className="rounded border border-accent-primary bg-accent-primary/15 px-4 py-3 text-sm text-surface-text"
        >
          <strong className="text-accent-text">Mã quẻ trên đường dẫn chưa hợp lệ: </strong>
          {parsedUrl.message} Bạn có thể tự tay gieo quẻ mới ngay bên dưới.
        </div>
      ) : null}

      {/* Bàn Gieo Ba Đồng Tiền Cổ Lỗ Vuông */}
      <div className="rounded border border-metal/55 bg-bg-elevated p-5 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <p className="text-xs uppercase tracking-widest text-metal font-medium">
            Phép Gieo Ba Đồng Tiền Cổ (Ngửa = 3 · Sấp = 2)
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
            Tĩnh Tâm Khởi Niệm &amp; Gieo Hào
          </h2>
          <p className="text-xs sm:text-sm text-text-muted max-w-xl">
            Hào 1 nằm dưới cùng, hào 6 ở trên cùng. Tổng 3 đồng xu bằng 6 (Lão Âm) hoặc 9 (Lão Dương)
            là hào động sinh ra Quẻ Biến.
          </p>
        </div>

        {/* 3 đồng tiền 3D */}
        <div className="flex items-center justify-center gap-5 sm:gap-10 py-2">
          <AntiqueCoin3D face={lastCoins[0]} flipCount={flipCounter} index={0} />
          <AntiqueCoin3D face={lastCoins[1]} flipCount={flipCounter} index={1} />
          <AntiqueCoin3D face={lastCoins[2]} flipCount={flipCounter} index={2} />
        </div>

        {/* Tiến độ gieo từng hào */}
        {stepLines.length > 0 && !evaluatedResult ? (
          <div className="max-w-md mx-auto rounded border border-metal/40 bg-bg p-4 space-y-2">
            <p className="text-xs uppercase tracking-wider text-metal font-medium">
              Đang gieo từng hào ({stepLines.length}/6 hào)
            </p>
            <ul className="space-y-1 text-xs sm:text-sm">
              {[...stepLines].reverse().map((line) => (
                <li
                  key={line.position}
                  className="flex items-center justify-between border-b border-metal/15 pb-1"
                >
                  <span className="text-text-muted">
                    {LINE_NAMES[line.position - 1]}
                  </span>
                  <span
                    className={
                      line.isMoving
                        ? 'text-accent-text font-medium'
                        : 'text-surface-text'
                    }
                  >
                    {describeCoinValue(line.value)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Nút điều khiển gieo từng hào & gieo nhanh */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleTossSingleLine}
            className="touch-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base sm:text-lg font-semibold antique-hover-lift cursor-pointer"
          >
            <span>
              {evaluatedResult || stepLines.length === 0
                ? 'Gieo Từng Hào (Bắt Đầu Hào 1)'
                : `Gieo Tiếp ${LINE_NAMES[stepLines.length]}`}
            </span>
          </button>

          <button
            type="button"
            onClick={handleQuickCastAll}
            className="touch-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-metal bg-accent-secondary text-on-accent-secondary font-heading text-base sm:text-lg font-semibold antique-hover-lift cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Gieo Nhanh 6 Hào</span>
          </button>

          {evaluatedResult || stepLines.length > 0 ? (
            <button
              type="button"
              onClick={handleReset}
              className="touch-target inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded border border-metal/50 bg-bg text-sm text-surface-text cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-metal" aria-hidden="true" />
              <span>Đặt lại</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* BẢNG KẾT QUẢ CUỘN TRỤC KHI ĐÃ ĐỦ 6 HÀO */}
      {evaluatedResult && primarySlice && nuclearSlice ? (
        <AntiqueScrollCard>
          <div className="space-y-6">
            {/* Đầu cuộn kết quả + Ấn triện chu sa */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-metal/35 pb-5">
              <div className="flex items-center gap-4">
                <HexagramLinesSvg
                  bits={evaluatedResult.primary.bits}
                  movingPositions={evaluatedResult.movingPositions}
                  className="w-28 h-28 shrink-0"
                />
                <div className="space-y-1">
                  <p className="font-ritual text-xs tracking-widest uppercase text-metal">
                    QUẺ CHỦ SỐ {evaluatedResult.primaryNumber} · MÃ ?q={evaluatedResult.code}
                  </p>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                    {primarySlice.fullName}
                  </h2>
                  <p className="text-sm text-metal font-medium">
                    {primarySlice.theme}
                  </p>
                  <p className="text-xs text-text-muted">
                    Thượng quái: {primarySlice.upperTrigramLabel} · Hạ quái:{' '}
                    {primarySlice.lowerTrigramLabel}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="touch-target inline-flex items-center gap-2 px-4 py-2 rounded border border-metal/60 bg-bg text-xs sm:text-sm text-surface-text cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-metal" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4 text-metal" aria-hidden="true" />
                  )}
                  <span>
                    {copied
                      ? 'Đã chép liên kết chia sẻ'
                      : `Chia sẻ (?q=${evaluatedResult.code})`}
                  </span>
                </button>

                <ShareCard9x16Button
                  realm="east"
                  badge={`QUẺ ${evaluatedResult.primaryNumber}`}
                  headline={primarySlice.fullName}
                  subtitle={primarySlice.theme}
                  highlights={[
                    { label: 'Thượng quái', value: primarySlice.upperTrigramLabel },
                    { label: 'Hạ quái', value: primarySlice.lowerTrigramLabel },
                    {
                      label: 'Quẻ Hỗ',
                      value: `Quẻ ${nuclearSlice.number} (${nuclearSlice.shortName})`,
                    },
                    {
                      label: 'Quẻ Biến',
                      value: changedSlice
                        ? `Quẻ ${changedSlice.number} (${changedSlice.shortName})`
                        : 'Quẻ Tĩnh',
                    },
                  ]}
                  sharePath={`/chia-se/gieo-que?q=${evaluatedResult.code}`}
                  fileName={`que-${evaluatedResult.primaryNumber}-${evaluatedResult.code}.png`}
                />

                <CinnabarSealStamp label="CHU DỊCH" subLabel="QUẺ ẤN" />
              </div>
            </div>

            {/* Chi tiết 6 hào */}
            <div className="rounded border border-metal/35 bg-bg p-4 space-y-2">
              <p className="text-xs uppercase tracking-wider text-metal font-medium">
                Chi Tiết Sáu Hào (Từ Thượng Hào Xuống Sơ Hào)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                {[...evaluatedResult.lines].reverse().map((line) => (
                  <div
                    key={line.position}
                    className="flex items-center justify-between px-3 py-1.5 rounded border border-metal/20"
                  >
                    <span className="text-text-muted">
                      {LINE_NAMES[line.position - 1]}
                    </span>
                    <span
                      className={
                        line.isMoving
                          ? 'text-accent-text font-semibold'
                          : 'text-surface-text'
                      }
                    >
                      {describeCoinValue(line.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ba cột: Quẻ Chủ - Quẻ Hỗ - Quẻ Biến */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Quẻ Chủ */}
              <article className="rounded border border-metal/45 bg-bg p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wider text-metal font-medium">
                    1. Quẻ Chủ (Hiện Tại)
                  </p>
                  <h3 className="font-heading text-xl font-bold text-surface-text">
                    Quẻ {primarySlice.number} · {primarySlice.fullName}
                  </h3>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    {primarySlice.summary}
                  </p>
                </div>
                <Link
                  href={`/phuong-dong/que/${primarySlice.slug}`}
                  className="touch-target inline-flex items-center text-xs sm:text-sm font-medium text-metal hover:underline"
                >
                  Đọc chi tiết quẻ {primarySlice.shortName} →
                </Link>
              </article>

              {/* Quẻ Hỗ */}
              <article className="rounded border border-metal/45 bg-bg p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wider text-metal font-medium">
                    2. Quẻ Hỗ (Diễn Biến Ẩn · Hào 2–5)
                  </p>
                  <h3 className="font-heading text-xl font-bold text-surface-text">
                    Quẻ {nuclearSlice.number} · {nuclearSlice.fullName}
                  </h3>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    {nuclearSlice.summary}
                  </p>
                </div>
                <Link
                  href={`/phuong-dong/que/${nuclearSlice.slug}`}
                  className="touch-target inline-flex items-center text-xs sm:text-sm font-medium text-metal hover:underline"
                >
                  Đọc chi tiết quẻ {nuclearSlice.shortName} →
                </Link>
              </article>

              {/* Quẻ Biến */}
              <article className="rounded border border-metal/45 bg-bg p-4 flex flex-col justify-between gap-3">
                {changedSlice && evaluatedResult.changed ? (
                  <>
                    <div className="space-y-2">
                      <p className="text-xs uppercase tracking-wider text-accent-text font-medium">
                        3. Quẻ Biến (Xu Hướng · Hào Động{' '}
                        {evaluatedResult.movingPositions.join(', ')})
                      </p>
                      <h3 className="font-heading text-xl font-bold text-surface-text">
                        Quẻ {changedSlice.number} · {changedSlice.fullName}
                      </h3>
                      <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                        {changedSlice.summary}
                      </p>
                    </div>
                    <Link
                      href={`/phuong-dong/que/${changedSlice.slug}`}
                      className="touch-target inline-flex items-center text-xs sm:text-sm font-medium text-metal hover:underline"
                    >
                      Đọc chi tiết quẻ {changedSlice.shortName} →
                    </Link>
                  </>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wider text-metal font-medium">
                      3. Quẻ Biến
                    </p>
                    <h3 className="font-heading text-xl font-bold text-surface-text">
                      Quẻ Tĩnh (Không Hào Động)
                    </h3>
                    <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                      Cả sáu hào đều là Thiếu Dương (7) hoặc Thiếu Âm (8), khí cục ổn định nên luận
                      trọng tâm vào lời Quẻ Chủ và cấu trúc Quẻ Hỗ.
                    </p>
                  </div>
                )}
              </article>
            </div>

            <p className="text-xs text-text-muted text-right">
              Nội dung mang tính giải trí, tham khảo.
            </p>
          </div>
        </AntiqueScrollCard>
      ) : null}

      {/* Lịch sử localStorage ("Chỉ lưu trên máy bạn", xóa từng mục & xóa tất cả) */}
      <div className="rounded border border-metal/40 bg-bg-elevated p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-bold text-surface-text">
              Lịch Sử Quẻ Đã Gieo Gần Đây
            </h3>
            <p className="text-xs text-text-muted">
              Chỉ lưu trên máy bạn (<code>localStorage</code>), không gửi lên máy chủ.
            </p>
          </div>

          {historyList.length > 0 ? (
            <button
              type="button"
              onClick={handleClearAllHistory}
              className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-metal/45 bg-bg text-xs text-accent-text cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xóa tất cả</span>
            </button>
          ) : null}
        </div>

        {historyList.length === 0 ? (
          <p className="text-xs text-text-muted">
            Chưa có quẻ nào được lưu trên trình duyệt này.
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {historyList.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded border border-metal/30 bg-bg px-3 py-2"
              >
                <Link
                  href={`/phuong-dong/gieo-que?q=${item.code}`}
                  className="touch-target flex flex-col justify-center min-w-0"
                >
                  <span className="font-heading text-sm font-semibold text-surface-text truncate">
                    Quẻ {item.primaryNumber} · {item.primaryName}
                  </span>
                  <span className="text-[11px] text-text-muted font-ritual">
                    ?q={item.code} · {item.savedAtLabel}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleDeleteOneHistory(item.id)}
                  aria-label={`Xóa quẻ ${item.primaryName} khỏi lịch sử`}
                  className="touch-target inline-flex items-center justify-center px-2 text-text-muted hover:text-accent-text cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
