'use client';

/**
 * Trình phát nhạc nền thực tế định dạng .m4a (AAC, type="audio/mp4") từ public/audio/:
 * - Nối mỗi HTMLAudioElement vào Web Audio GainNode qua MediaElementAudioSourceNode
 *   (hỗ trợ điều khiển âm lượng & ducking mượt kể cả trên iOS Safari; có dự phòng audio.volume).
 * - KHÔNG dùng thuộc tính `loop` mặc định của thẻ <audio> (tránh khoảng lặng đầu/cuối khung AAC).
 * - Dùng hai kênh song song (Deck A / Deck B) lặp bằng crossfade công suất đều 4 giây.
 * - Dùng `preload="none"` để chỉ tải luồng nhạc khi người dùng bấm "Bước vào" hoặc bật âm thanh.
 * - Tab ẩn: fade về 0 rồi mới pause; quay lại tab: fade lên lại.
 * - Tự hạ 30% âm lượng nền (ducking) khi có âm thanh tương tác rồi hồi lại mượt mà.
 * - Nếu trình duyệt từ chối tự phát (NotAllowedError): không báo lỗi, thử lại ở lần chạm kế tiếp.
 * - Nếu tải file lỗi: im lặng hoàn toàn, không hiện lỗi kỹ thuật ra giao diện.
 */

export const AMBIENT_TRACKS: readonly string[] = ['/audio/nhac-nen.m4a'];
export const AUDIO_MIME_TYPE = 'audio/mp4';

export const DEFAULT_MASTER_VOLUME = 0.35;
export const FADE_IN_MS = 2500;
export const FADE_OUT_MS = 1000;
export const TAB_HIDE_FADE_MS = 350;
export const RESUME_FADE_IN_MS = 1000;
export const CROSSFADE_SEC = 4.0;
export const AAC_HEAD_TRIM_SEC = 0.08;
export const AAC_TAIL_TRIM_SEC = 0.25;
export const SFX_DUCK_FACTOR = 0.7; // Hạ 30% âm lượng nền khi có SFX

export type DeckId = 'A' | 'B';

export interface AmbientPlaybackSnapshot {
  running: boolean;
  pausedForTab: boolean;
  activeDeck: DeckId;
  trackSrc: string;
  currentTime: number;
  duration: number;
  isCrossfading: boolean;
  volume: number;
}

type StatusListener = (running: boolean) => void;

interface AudioContextWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function safeSetElementVolume(audio: HTMLAudioElement, volume: number): void {
  try {
    audio.volume = clamp(volume, 0, 1);
  } catch {
    // iOS Safari khóa thuộc tính volume chỉ đọc; GainNode sẽ đảm nhiệm điều khiển âm lượng
  }
}

function safeSeek(audio: HTMLAudioElement, seconds: number): void {
  try {
    const target = Math.max(0, seconds);
    if (audio.readyState >= 1) {
      audio.currentTime = target;
    } else if (target > 0) {
      const onMeta = () => {
        try {
          if (Number.isFinite(audio.duration) && audio.duration > target + 1) {
            audio.currentTime = target;
          }
        } catch {
          // Bỏ qua nếu chưa thể seek
        }
      };
      audio.addEventListener('loadedmetadata', onMeta, { once: true });
    }
  } catch {
    // Bỏ qua lỗi seek sớm
  }
}

function createAudioDeck(src: string): HTMLAudioElement {
  const audio = document.createElement('audio');
  audio.preload = 'none';
  // Tuyệt đối không dùng loop mặc định vì file AAC (.m4a) có khoảng lặng đầu/cuối
  audio.loop = false;
  audio.setAttribute('playsinline', '');
  safeSetElementVolume(audio, 1);

  const source = document.createElement('source');
  source.src = src;
  source.type = AUDIO_MIME_TYPE;
  audio.appendChild(source);

  return audio;
}

function updateDeckSource(audio: HTMLAudioElement, src: string): void {
  const existing = audio.querySelector('source');
  if (existing && existing.getAttribute('src') === src) {
    return;
  }
  while (audio.firstChild) {
    audio.removeChild(audio.firstChild);
  }
  const source = document.createElement('source');
  source.src = src;
  source.type = AUDIO_MIME_TYPE;
  audio.appendChild(source);
  audio.load();
}

function isAutoplayBlockedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const name = 'name' in err ? String((err as { name?: unknown }).name) : '';
  return name === 'NotAllowedError' || name === 'AbortError';
}

class CrossfadeM4aAmbientEngine {
  private decks: Record<DeckId, HTMLAudioElement> | null = null;
  private deckVolumes: Record<DeckId, number> = { A: 0, B: 0 };
  private audioCtx: AudioContext | null = null;
  private deckGains: Record<DeckId, GainNode> | null = null;
  private duckGain: GainNode | null = null;

  private activeDeckId: DeckId = 'A';
  private trackIndex = 0;

  private masterVolume = DEFAULT_MASTER_VOLUME;
  private running = false;
  private pausedForTab = false;
  private isCrossfading = false;
  private standbyUnlocked = false;
  private pendingGestureRetry = false;

  private fadeRafId: number | null = null;
  private crossfadeRafId: number | null = null;
  private duckResetTimer: number | null = null;
  private statusListeners = new Set<StatusListener>();
  private retryCleanup: (() => void) | null = null;

  public subscribeStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private emitStatus(): void {
    for (const listener of this.statusListeners) {
      try {
        listener(this.running);
      } catch {
        // Bỏ qua lỗi từ subscriber
      }
    }
  }

  private ensureWebAudioGraph(decks: Record<DeckId, HTMLAudioElement>): void {
    if (this.audioCtx && this.deckGains && this.duckGain) {
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => {});
      }
      return;
    }

    if (typeof window === 'undefined') return;
    const AudioCtxCtor =
      window.AudioContext || (window as AudioContextWindow).webkitAudioContext;
    if (!AudioCtxCtor) return;

    try {
      const ctx = new AudioCtxCtor();
      const duckGain = ctx.createGain();
      duckGain.gain.setValueAtTime(1, ctx.currentTime);
      duckGain.connect(ctx.destination);

      const gainA = ctx.createGain();
      gainA.gain.setValueAtTime(0, ctx.currentTime);
      gainA.connect(duckGain);

      const gainB = ctx.createGain();
      gainB.gain.setValueAtTime(0, ctx.currentTime);
      gainB.connect(duckGain);

      const sourceA = ctx.createMediaElementSource(decks.A);
      sourceA.connect(gainA);

      const sourceB = ctx.createMediaElementSource(decks.B);
      sourceB.connect(gainB);

      this.audioCtx = ctx;
      this.duckGain = duckGain;
      this.deckGains = { A: gainA, B: gainB };

      // Khi nối qua Web Audio GainNode, giữ volume thẻ audio ở 1 để GainNode toàn quyền điều tiết
      safeSetElementVolume(decks.A, 1);
      safeSetElementVolume(decks.B, 1);

      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    } catch {
      // Dự phòng an toàn bằng audio.volume nếu môi trường không cho gắn MediaElementAudioSourceNode
      this.audioCtx = null;
      this.duckGain = null;
      this.deckGains = null;
    }
  }

  private setDeckGain(id: DeckId, volume: number): void {
    const v = clamp(volume, 0, 1);
    this.deckVolumes[id] = v;

    if (this.audioCtx && this.deckGains) {
      try {
        const gainNode = this.deckGains[id];
        gainNode.gain.cancelScheduledValues(this.audioCtx.currentTime);
        gainNode.gain.setValueAtTime(v, this.audioCtx.currentTime);
        return;
      } catch {
        // Rơi về audio.volume
      }
    }

    const deck = this.decks?.[id];
    if (deck) {
      safeSetElementVolume(deck, v);
    }
  }

  private getDeckGain(id: DeckId): number {
    return this.deckVolumes[id];
  }

  private clearGestureRetry(): void {
    this.pendingGestureRetry = false;
    if (this.retryCleanup) {
      this.retryCleanup();
      this.retryCleanup = null;
    }
  }

  private scheduleRetryOnNextGesture(): void {
    if (typeof window === 'undefined' || this.retryCleanup) return;
    this.pendingGestureRetry = true;

    const retry = () => {
      this.clearGestureRetry();
      if (!this.running) {
        this.start();
      }
    };

    window.addEventListener('pointerdown', retry, { once: true, passive: true });
    window.addEventListener('keydown', retry, { once: true });
    this.retryCleanup = () => {
      window.removeEventListener('pointerdown', retry);
      window.removeEventListener('keydown', retry);
    };
  }

  private ensureDecks(): Record<DeckId, HTMLAudioElement> | null {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return null;
    }
    if (this.decks) {
      return this.decks;
    }

    try {
      const initialSrc = AMBIENT_TRACKS[0] ?? '/audio/nhac-nen.m4a';
      const deckA = createAudioDeck(initialSrc);
      const deckB = createAudioDeck(initialSrc);

      const attachDeckListeners = (id: DeckId, audio: HTMLAudioElement) => {
        audio.addEventListener('timeupdate', () => {
          this.handleTimeUpdate(id, audio);
        });
        audio.addEventListener('ended', () => {
          this.handleDeckEnded(id);
        });
        audio.addEventListener('error', () => {
          this.handleDeckError(id);
        });
      };

      attachDeckListeners('A', deckA);
      attachDeckListeners('B', deckB);

      this.decks = { A: deckA, B: deckB };
      return this.decks;
    } catch {
      return null;
    }
  }

  private canBrowserPlayM4a(audio: HTMLAudioElement): boolean {
    try {
      if (typeof audio.canPlayType !== 'function') {
        return true;
      }
      const support =
        audio.canPlayType('audio/mp4; codecs="mp4a.40.2"') ||
        audio.canPlayType(AUDIO_MIME_TYPE);
      return support !== '';
    } catch {
      return false;
    }
  }

  private getStandbyDeckId(): DeckId {
    return this.activeDeckId === 'A' ? 'B' : 'A';
  }

  private cancelFadeAnimation(): void {
    if (this.fadeRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
  }

  private cancelCrossfadeAnimation(): void {
    if (this.crossfadeRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.crossfadeRafId);
      this.crossfadeRafId = null;
    }
    this.isCrossfading = false;
  }

  private animateDeckVolume(
    id: DeckId,
    fromVolume: number,
    toVolume: number,
    durationMs: number,
    onComplete?: () => void
  ): void {
    this.cancelFadeAnimation();
    if (typeof window === 'undefined' || durationMs <= 0) {
      this.setDeckGain(id, toVolume);
      onComplete?.();
      return;
    }

    const startTime = performance.now();
    this.setDeckGain(id, fromVolume);

    const step = (now: number) => {
      const progress = clamp((now - startTime) / durationMs, 0, 1);
      const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
      const current = fromVolume + (toVolume - fromVolume) * eased;
      this.setDeckGain(id, current);

      if (progress < 1) {
        this.fadeRafId = window.requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        onComplete?.();
      }
    };

    this.fadeRafId = window.requestAnimationFrame(step);
  }

  private failSilently(): void {
    this.clearGestureRetry();
    this.cancelFadeAnimation();
    this.cancelCrossfadeAnimation();
    if (this.decks) {
      for (const id of ['A', 'B'] as const) {
        try {
          this.decks[id].pause();
          this.setDeckGain(id, 0);
        } catch {
          // Bỏ qua
        }
      }
    }
    const wasRunning = this.running;
    this.running = false;
    this.pausedForTab = false;
    if (wasRunning) {
      this.emitStatus();
    }
  }

  private handleDeckError(id: DeckId): void {
    if (!this.running) return;
    if (id === this.activeDeckId || this.isCrossfading) {
      this.failSilently();
    }
  }

  private handleTimeUpdate(id: DeckId, audio: HTMLAudioElement): void {
    if (!this.running || this.pausedForTab || this.isCrossfading) return;
    if (id !== this.activeDeckId) return;

    const duration = audio.duration;
    if (!Number.isFinite(duration) || duration <= 1.5) return;

    const crossfadeSec = Math.min(CROSSFADE_SEC, Math.max(0.8, duration * 0.25));
    const remaining = duration - audio.currentTime;
    if (remaining <= crossfadeSec + AAC_TAIL_TRIM_SEC) {
      this.startCrossfadeToNext(crossfadeSec);
    }
  }

  private handleDeckEnded(id: DeckId): void {
    if (!this.running || this.pausedForTab) return;
    if (id !== this.activeDeckId || this.isCrossfading) return;

    const decks = this.decks;
    if (!decks) return;
    const nextId = this.getStandbyDeckId();
    const nextDeck = decks[nextId];

    this.trackIndex = (this.trackIndex + 1) % AMBIENT_TRACKS.length;
    const nextSrc = AMBIENT_TRACKS[this.trackIndex] ?? '/audio/nhac-nen.m4a';
    updateDeckSource(nextDeck, nextSrc);
    nextDeck.loop = false;
    this.setDeckGain(nextId, 0);
    safeSeek(nextDeck, AAC_HEAD_TRIM_SEC);

    this.activeDeckId = nextId;
    const playPromise = nextDeck.play();
    if (playPromise && typeof playPromise.then === 'function') {
      void playPromise
        .then(() => {
          if (!this.running || this.pausedForTab) {
            nextDeck.pause();
            return;
          }
          this.animateDeckVolume(nextId, 0, this.masterVolume, 700);
        })
        .catch((err) => {
          if (isAutoplayBlockedError(err)) {
            this.running = false;
            this.emitStatus();
            this.scheduleRetryOnNextGesture();
          } else {
            this.failSilently();
          }
        });
    } else {
      this.animateDeckVolume(nextId, 0, this.masterVolume, 700);
    }
  }

  private startCrossfadeToNext(crossfadeSec: number): void {
    const decks = this.decks;
    if (!decks || this.isCrossfading || !this.running) return;

    const outgoingId = this.activeDeckId;
    const incomingId = this.getStandbyDeckId();
    const outgoing = decks[outgoingId];
    const incoming = decks[incomingId];

    this.isCrossfading = true;
    this.cancelFadeAnimation();

    this.trackIndex = (this.trackIndex + 1) % AMBIENT_TRACKS.length;
    const nextSrc = AMBIENT_TRACKS[this.trackIndex] ?? '/audio/nhac-nen.m4a';
    updateDeckSource(incoming, nextSrc);
    incoming.loop = false;
    this.setDeckGain(incomingId, 0);

    const headTrim =
      Number.isFinite(outgoing.duration) && outgoing.duration > 5
        ? AAC_HEAD_TRIM_SEC
        : 0;
    safeSeek(incoming, headTrim);

    const startFade = () => {
      if (!this.running || this.pausedForTab) {
        incoming.pause();
        this.isCrossfading = false;
        return;
      }

      const startOutVol =
        this.getDeckGain(outgoingId) > 0
          ? this.getDeckGain(outgoingId)
          : this.masterVolume;
      const durationMs = Math.max(400, crossfadeSec * 1000);
      const startTime = performance.now();

      const step = (now: number) => {
        if (!this.running || this.pausedForTab) {
          this.cancelCrossfadeAnimation();
          return;
        }
        const progress = clamp((now - startTime) / durationMs, 0, 1);
        const outVol = startOutVol * Math.cos(progress * Math.PI * 0.5);
        const inVol = this.masterVolume * Math.sin(progress * Math.PI * 0.5);

        this.setDeckGain(outgoingId, outVol);
        this.setDeckGain(incomingId, inVol);

        if (progress < 1) {
          this.crossfadeRafId = window.requestAnimationFrame(step);
        } else {
          this.crossfadeRafId = null;
          this.isCrossfading = false;
          try {
            outgoing.pause();
            this.setDeckGain(outgoingId, 0);
            outgoing.currentTime = 0;
          } catch {
            // Bỏ qua
          }
          this.activeDeckId = incomingId;
        }
      };

      this.crossfadeRafId = window.requestAnimationFrame(step);
    };

    try {
      const playPromise = incoming.play();
      if (playPromise && typeof playPromise.then === 'function') {
        void playPromise
          .then(startFade)
          .catch(() => {
            this.failSilently();
          });
      } else {
        startFade();
      }
    } catch {
      this.failSilently();
    }
  }

  /**
   * Hạ nhẹ 30% âm lượng nhạc nền khi có âm thanh tương tác (SFX), sau đó hồi lại êm ái.
   */
  public duckForSfx(holdMs = 420): void {
    if (!this.running || this.pausedForTab) return;

    if (this.audioCtx && this.duckGain) {
      try {
        const now = this.audioCtx.currentTime;
        const g = this.duckGain.gain;
        g.cancelScheduledValues(now);
        g.setValueAtTime(g.value, now);
        g.linearRampToValueAtTime(SFX_DUCK_FACTOR, now + 0.06);
        g.linearRampToValueAtTime(1, now + 0.06 + holdMs / 1000 + 0.35);
        return;
      } catch {
        // Rơi về dự phòng
      }
    }

    if (typeof window === 'undefined' || this.isCrossfading) return;
    if (this.duckResetTimer !== null) {
      window.clearTimeout(this.duckResetTimer);
    }
    const id = this.activeDeckId;
    this.setDeckGain(id, this.masterVolume * SFX_DUCK_FACTOR);
    this.duckResetTimer = window.setTimeout(() => {
      this.duckResetTimer = null;
      if (this.running && !this.pausedForTab && !this.isCrossfading) {
        this.setDeckGain(this.activeDeckId, this.masterVolume);
      }
    }, holdMs);
  }

  /**
   * Bắt đầu nhạc nền trực tiếp trong thao tác bấm "Bước vào" hoặc bật âm thanh.
   */
  public start(): boolean {
    const decks = this.ensureDecks();
    if (!decks) return false;

    const activeId = this.activeDeckId;
    const active = decks[activeId];
    if (!this.canBrowserPlayM4a(active)) {
      this.failSilently();
      return false;
    }

    this.clearGestureRetry();
    this.ensureWebAudioGraph(decks);

    try {
      this.cancelFadeAnimation();
      this.cancelCrossfadeAnimation();

      const standbyId = this.getStandbyDeckId();
      const standby = decks[standbyId];
      standby.pause();
      this.setDeckGain(standbyId, 0);

      // Mở khóa quyền phát tự động cho kênh dự phòng ngay trong thao tác bấm nút (hỗ trợ Safari/iPhone)
      if (!this.standbyUnlocked) {
        standby.muted = true;
        try {
          const unlockPromise = standby.play();
          if (unlockPromise && typeof unlockPromise.then === 'function') {
            void unlockPromise
              .then(() => {
                if (!this.isCrossfading) {
                  standby.pause();
                  safeSeek(standby, 0);
                }
                standby.muted = false;
                this.standbyUnlocked = true;
              })
              .catch(() => {
                standby.muted = false;
              });
          } else {
            standby.pause();
            standby.muted = false;
            this.standbyUnlocked = true;
          }
        } catch {
          standby.muted = false;
        }
      }

      active.loop = false;
      if (active.currentTime < AAC_HEAD_TRIM_SEC && active.readyState >= 1) {
        if (Number.isFinite(active.duration) && active.duration > 5) {
          safeSeek(active, AAC_HEAD_TRIM_SEC);
        }
      }

      const startFromVol = this.running ? this.getDeckGain(activeId) : 0;
      this.setDeckGain(activeId, startFromVol);

      this.running = true;
      this.pausedForTab = false;
      this.emitStatus();

      const playPromise = active.play();
      if (playPromise && typeof playPromise.then === 'function') {
        void playPromise
          .then(() => {
            if (!this.running || this.pausedForTab) {
              active.pause();
              return;
            }
            this.animateDeckVolume(activeId, startFromVol, this.masterVolume, FADE_IN_MS);
          })
          .catch((err) => {
            if (isAutoplayBlockedError(err)) {
              this.running = false;
              this.emitStatus();
              this.scheduleRetryOnNextGesture();
            } else {
              this.failSilently();
            }
          });
      } else {
        this.animateDeckVolume(activeId, startFromVol, this.masterVolume, FADE_IN_MS);
      }

      return true;
    } catch {
      this.failSilently();
      return false;
    }
  }

  public stop(): void {
    this.clearGestureRetry();
    if (!this.running) return;
    this.running = false;
    this.pausedForTab = false;
    this.cancelCrossfadeAnimation();
    this.emitStatus();

    const decks = this.decks;
    if (!decks) return;

    const activeId = this.activeDeckId;
    const standbyId = this.getStandbyDeckId();
    const active = decks[activeId];
    const standby = decks[standbyId];
    try {
      standby.pause();
      this.setDeckGain(standbyId, 0);
    } catch {
      // Bỏ qua
    }

    const curVol = this.getDeckGain(activeId);
    if (curVol > 0.005 && !active.paused) {
      this.animateDeckVolume(activeId, curVol, 0, FADE_OUT_MS, () => {
        if (!this.running) {
          try {
            active.pause();
          } catch {
            // Bỏ qua
          }
        }
      });
    } else {
      try {
        active.pause();
        this.setDeckGain(activeId, 0);
      } catch {
        // Bỏ qua
      }
    }
  }

  /**
   * Tab bị ẩn: fade nhanh về 0 rồi mới pause để không bị khựng âm thanh.
   */
  public pauseForHiddenTab(): void {
    if (!this.running || this.pausedForTab) return;
    this.pausedForTab = true;
    this.cancelCrossfadeAnimation();

    const decks = this.decks;
    if (!decks) return;

    const activeId = this.activeDeckId;
    const standbyId = this.getStandbyDeckId();
    try {
      decks[standbyId].pause();
      this.setDeckGain(standbyId, 0);
    } catch {
      // Bỏ qua
    }

    const curVol = this.getDeckGain(activeId);
    if (curVol > 0.005 && !decks[activeId].paused) {
      this.animateDeckVolume(activeId, curVol, 0, TAB_HIDE_FADE_MS, () => {
        if (this.pausedForTab || !this.running) {
          try {
            decks.A.pause();
            decks.B.pause();
          } catch {
            // Bỏ qua
          }
        }
      });
    } else {
      try {
        decks.A.pause();
        decks.B.pause();
      } catch {
        // Bỏ qua
      }
    }
  }

  public resumeFromVisibleTab(): void {
    if (!this.running || !this.pausedForTab) return;
    this.pausedForTab = false;

    const decks = this.decks;
    if (!decks) return;

    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }

    const activeId = this.activeDeckId;
    const standbyId = this.getStandbyDeckId();
    const active = decks[activeId];
    this.setDeckGain(standbyId, 0);
    this.setDeckGain(activeId, 0);

    try {
      const playPromise = active.play();
      if (playPromise && typeof playPromise.then === 'function') {
        void playPromise
          .then(() => {
            if (!this.running || this.pausedForTab) {
              active.pause();
              return;
            }
            this.animateDeckVolume(activeId, 0, this.masterVolume, RESUME_FADE_IN_MS);
          })
          .catch((err) => {
            if (isAutoplayBlockedError(err)) {
              this.running = false;
              this.emitStatus();
              this.scheduleRetryOnNextGesture();
            } else {
              this.failSilently();
            }
          });
      } else {
        this.animateDeckVolume(activeId, 0, this.masterVolume, RESUME_FADE_IN_MS);
      }
    } catch {
      this.failSilently();
    }
  }

  public isRunning(): boolean {
    return this.running;
  }

  public isPendingRetry(): boolean {
    return this.pendingGestureRetry;
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  public setMasterVolume(nextVolume: number): void {
    const clamped = clamp(nextVolume, 0, 1);
    this.masterVolume = clamped;
    if (this.decks && this.running && !this.pausedForTab && !this.isCrossfading) {
      this.cancelFadeAnimation();
      this.setDeckGain(this.activeDeckId, clamped);
    }
  }

  public getPlaybackSnapshot(): AmbientPlaybackSnapshot {
    const active = this.decks?.[this.activeDeckId];
    const trackSrc = AMBIENT_TRACKS[this.trackIndex] ?? '/audio/nhac-nen.m4a';
    return {
      running: this.running,
      pausedForTab: this.pausedForTab,
      activeDeck: this.activeDeckId,
      trackSrc,
      currentTime: active && Number.isFinite(active.currentTime) ? active.currentTime : 0,
      duration: active && Number.isFinite(active.duration) ? active.duration : 0,
      isCrossfading: this.isCrossfading,
      volume: this.masterVolume,
    };
  }

  public seekNearEndForCrossfadeTest(): boolean {
    if (!this.decks || !this.running || this.isCrossfading) return false;
    const active = this.decks[this.activeDeckId];
    if (!Number.isFinite(active.duration) || active.duration <= CROSSFADE_SEC + 4) {
      return false;
    }
    try {
      active.currentTime = Math.max(
        0,
        active.duration - (CROSSFADE_SEC + AAC_TAIL_TRIM_SEC + 3.0)
      );
      return true;
    } catch {
      return false;
    }
  }
}

export const ambientEngine = new CrossfadeM4aAmbientEngine();
