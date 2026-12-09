'use client';

import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, FastForward } from 'lucide-react';
import {
  ambientEngine,
  AMBIENT_TRACKS,
  CROSSFADE_SEC,
  DEFAULT_MASTER_VOLUME,
  type AmbientPlaybackSnapshot,
} from '@/lib/audio/ambient-engine';
import {
  playCoinToss,
  playGuzhengPluck,
  playRitualChimeAndSeal,
  primeSfxEngine,
} from '@/lib/audio/ancient-sfx';

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function DevAudioMixerClient() {
  const [snapshot, setSnapshot] = useState<AmbientPlaybackSnapshot>(() =>
    ambientEngine.getPlaybackSnapshot()
  );
  const [masterVol, setMasterVol] = useState<number>(() =>
    ambientEngine.getMasterVolume()
  );

  useEffect(() => {
    const unsub = ambientEngine.subscribeStatus(() => {
      setSnapshot(ambientEngine.getPlaybackSnapshot());
    });
    const timer = window.setInterval(() => {
      setSnapshot(ambientEngine.getPlaybackSnapshot());
    }, 500);
    return () => {
      unsub();
      window.clearInterval(timer);
    };
  }, []);

  const handleToggleMaster = () => {
    if (snapshot.running) {
      ambientEngine.stop();
    } else {
      primeSfxEngine();
      ambientEngine.start();
    }
    setSnapshot(ambientEngine.getPlaybackSnapshot());
  };

  const handleMasterVolume = (val: number) => {
    setMasterVol(val);
    ambientEngine.setMasterVolume(val);
    setSnapshot(ambientEngine.getPlaybackSnapshot());
  };

  const handleReset = () => {
    handleMasterVolume(DEFAULT_MASTER_VOLUME);
  };

  const handleTestCrossfade = () => {
    ambientEngine.seekNearEndForCrossfadeTest();
    setSnapshot(ambientEngine.getPlaybackSnapshot());
  };

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-10 space-y-8">
      <header className="space-y-2 border-b border-jade/25 pb-5">
        <p className="text-xs uppercase tracking-[0.24em] text-jade font-semibold">
          Công Cụ Nội Bộ (Chỉ Bật Ở Môi Trường Phát Triển)
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-moon">
          Bàn Thử Nhạc Nền (.m4a) &amp; Âm Thanh Tương Tác
        </h1>
        <p className="text-sm text-text-muted">
          Phát tệp nhạc thật <code className="text-jade">{AMBIENT_TRACKS.join(', ')}</code>{' '}
          (nguồn <code className="text-jade">audio/mp4</code>) bằng 2 kênh nối vòng crossfade{' '}
          {CROSSFADE_SEC}s không dùng loop mặc định.
        </p>
      </header>

      {/* Điều khiển nhạc nền .m4a */}
      <div className="jade-tile p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToggleMaster}
              className="jade-plaque-btn sword-sheen touch-target inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              {snapshot.running ? (
                <>
                  <Volume2 className="w-4 h-4 text-jade" aria-hidden="true" />
                  <span>Đang phát nhạc nền (Bấm để tắt)</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-text-muted" aria-hidden="true" />
                  <span>Bật nhạc nền .m4a (Fade-in 1.8s)</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!snapshot.running || snapshot.duration <= CROSSFADE_SEC + 4}
              onClick={handleTestCrossfade}
              className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-jade/45 bg-bg text-xs text-moon hover:border-jade disabled:opacity-45 cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5 text-jade" aria-hidden="true" />
              <span>Nhảy tới 7s cuối (Thử Crossfade)</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-jade/35 bg-bg text-xs text-moon hover:border-jade cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-jade" aria-hidden="true" />
              <span>Mặc định</span>
            </button>
          </div>

          <label className="flex items-center gap-3 text-xs text-moon min-w-[220px]">
            <span className="text-text-muted shrink-0">Âm lượng nhạc nền</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={masterVol}
              onChange={(e) => handleMasterVolume(Number(e.target.value))}
              className="w-full accent-[#6fd3c1]"
            />
            <span className="tabular-figures w-10 text-right text-jade font-semibold">
              {masterVol.toFixed(2)}
            </span>
          </label>
        </div>

        {/* Trạng thái kênh phát A / B */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-jade/20 pt-4 text-xs">
          <div className="rounded border border-jade/25 bg-bg/70 p-3 space-y-1">
            <p className="text-text-muted uppercase tracking-wider text-[10px]">
              Kênh đang phát
            </p>
            <p className="font-heading text-lg font-bold text-jade">
              Deck {snapshot.activeDeck}
            </p>
          </div>
          <div className="rounded border border-jade/25 bg-bg/70 p-3 space-y-1">
            <p className="text-text-muted uppercase tracking-wider text-[10px]">
              Trạng thái nối vòng
            </p>
            <p className="font-heading text-lg font-bold text-moon">
              {snapshot.isCrossfading ? 'Đang Crossfade...' : snapshot.running ? 'Đang phát' : 'Đang tắt'}
            </p>
          </div>
          <div className="rounded border border-jade/25 bg-bg/70 p-3 space-y-1">
            <p className="text-text-muted uppercase tracking-wider text-[10px]">
              Thời lượng hiện tại
            </p>
            <p className="tabular-figures font-heading text-lg font-bold text-moon">
              {formatSeconds(snapshot.currentTime)} / {formatSeconds(snapshot.duration)}
            </p>
          </div>
          <div className="rounded border border-jade/25 bg-bg/70 p-3 space-y-1">
            <p className="text-text-muted uppercase tracking-wider text-[10px]">
              Nguồn phát
            </p>
            <p className="text-xs font-medium text-jade truncate">
              {snapshot.trackSrc}
            </p>
          </div>
        </div>
      </div>

      {/* Thử 3 âm thanh tương tác */}
      <div className="space-y-3">
        <h2 className="font-heading text-2xl font-bold text-moon">
          Âm Thanh Tương Tác (Giới Hạn 1 Âm / 300ms)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => playGuzhengPluck()}
            className="jade-tile sword-sheen touch-target p-4 text-left space-y-1 cursor-pointer"
          >
            <p className="text-xs uppercase tracking-wider text-jade font-semibold">
              Chuyển Tab / Chọn Cung
            </p>
            <p className="font-heading text-lg font-bold text-moon">
              Gảy Đàn Tranh (D4 / A4)
            </p>
            <p className="text-xs text-text-muted">
              Tiếng gảy dây ngắn điệu Vũ, tự giải phóng node sau khi phát.
            </p>
          </button>

          <button
            type="button"
            onClick={() => playCoinToss()}
            className="jade-tile sword-sheen touch-target p-4 text-left space-y-1 cursor-pointer"
          >
            <p className="text-xs uppercase tracking-wider text-jade font-semibold">
              Gieo Quẻ Kinh Dịch
            </p>
            <p className="font-heading text-lg font-bold text-moon">
              Tung 3 Đồng Tiền Cổ
            </p>
            <p className="text-xs text-text-muted">
              2–3 tiếng kim loại họa âm cao lệch nhau vài chục ms.
            </p>
          </button>

          <button
            type="button"
            onClick={() => playRitualChimeAndSeal()}
            className="jade-tile sword-sheen touch-target p-4 text-left space-y-1 cursor-pointer"
          >
            <p className="text-xs uppercase tracking-wider text-jade font-semibold">
              Đủ 6 Hào / Lập Xong Lá Số
            </p>
            <p className="font-heading text-lg font-bold text-moon">
              Chuông Đồng &amp; Đóng Ấn
            </p>
            <p className="text-xs text-text-muted">
              Chuông đồng D4 kết hợp tiếng ấn trầm (lowpass 155Hz).
            </p>
          </button>
        </div>
      </div>
    </section>
  );
}
