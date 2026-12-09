'use client';

/**
 * Trình phát nhạc nền thực tế định dạng .m4a (AAC, type="audio/mp4") từ public/audio/:
 * - KHÔNG dùng thuộc tính `loop` mặc định của thẻ <audio> (tránh khoảng lặng đầu/cuối do khung AAC).
 * - Dùng hai kênh song song (Deck A / Deck B) lặp bằng crossfade công suất đều (equal-power cosine/sine)
 *   kèm cắt lặng đầu/cuối nhẹ (AAC_HEAD_TRIM_SEC / AAC_TAIL_TRIM_SEC) để nối vòng mượt không khựng.
 * - Dùng `preload="none"` để chỉ tải luồng nhạc khi người dùng bấm nút loa (không tốn băng thông lúc mới vào trang).
 * - Khi trình duyệt không hỗ trợ hoặc không phát được: tự tắt nhạc êm và đồng bộ trạng thái nút loa,
 *   tuyệt đối không hiển thị lỗi kỹ thuật ra giao diện.
 */

export const AMBIENT_TRACKS: readonly string[] = ['/audio/nhac-nen.m4a'];
export const AUDIO_MIME_TYPE = 'audio/mp4';

export const DEFAULT_MASTER_VOLUME = 0.42;
export const FADE_IN_MS = 1800;
export const FADE_OUT_MS = 800;
export const RESUME_FADE_IN_MS = 1000;
export const CROSSFADE_SEC = 4.0;
export const AAC_HEAD_TRIM_SEC = 0.08;
export const AAC_TAIL_TRIM_SEC = 0.25;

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

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function safeSetVolume(audio: HTMLAudioElement, volume: number): void {
  try {
    audio.volume = clamp(volume, 0, 1);
  } catch {
    // Một số trình duyệt di động (như iOS Safari) khóa thuộc tính volume chỉ đọc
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
  safeSetVolume(audio, 0);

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

class CrossfadeM4aAmbientEngine {
  private decks: Record<DeckId, HTMLAudioElement> | null = null;
  private activeDeckId: DeckId = 'A';
  private trackIndex = 0;

  private masterVolume = DEFAULT_MASTER_VOLUME;
  private running = false;
  private pausedForTab = false;
  private isCrossfading = false;
  private standbyUnlocked = false;

  private fadeRafId: number | null = null;
  private crossfadeRafId: number | null = null;
  private statusListeners = new Set<StatusListener>();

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

  private animateVolume(
    audio: HTMLAudioElement,
    fromVolume: number,
    toVolume: number,
    durationMs: number,
    onComplete?: () => void
  ): void {
    this.cancelFadeAnimation();
    if (typeof window === 'undefined' || durationMs <= 0) {
      safeSetVolume(audio, toVolume);
      onComplete?.();
      return;
    }

    const startTime = performance.now();
    safeSetVolume(audio, fromVolume);

    const step = (now: number) => {
      const progress = clamp((now - startTime) / durationMs, 0, 1);
      // Đường cong mượt ease-in-out tránh cảm giác giật âm lượng
      const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
      const current = fromVolume + (toVolume - fromVolume) * eased;
      safeSetVolume(audio, current);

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
    this.cancelFadeAnimation();
    this.cancelCrossfadeAnimation();
    if (this.decks) {
      for (const id of ['A', 'B'] as const) {
        try {
          this.decks[id].pause();
          safeSetVolume(this.decks[id], 0);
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

    // Dự phòng nếu trình duyệt giảm nhịp timeupdate khi gần hết bài
    const decks = this.decks;
    if (!decks) return;
    const nextId = this.getStandbyDeckId();
    const nextDeck = decks[nextId];

    this.trackIndex = (this.trackIndex + 1) % AMBIENT_TRACKS.length;
    const nextSrc = AMBIENT_TRACKS[this.trackIndex] ?? '/audio/nhac-nen.m4a';
    updateDeckSource(nextDeck, nextSrc);
    nextDeck.loop = false;
    safeSetVolume(nextDeck, 0);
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
          this.animateVolume(nextDeck, 0, this.masterVolume, 700);
        })
        .catch(() => {
          this.failSilently();
        });
    } else {
      this.animateVolume(nextDeck, 0, this.masterVolume, 700);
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
    safeSetVolume(incoming, 0);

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

      const startOutVol = outgoing.volume > 0 ? outgoing.volume : this.masterVolume;
      const durationMs = Math.max(400, crossfadeSec * 1000);
      const startTime = performance.now();

      const step = (now: number) => {
        if (!this.running || this.pausedForTab) {
          this.cancelCrossfadeAnimation();
          return;
        }
        const progress = clamp((now - startTime) / durationMs, 0, 1);
        // Crossfade công suất đều (equal-power) giữ âm lượng nền mượt, không bị hụt giữa đoạn nối
        const outVol = startOutVol * Math.cos(progress * Math.PI * 0.5);
        const inVol = this.masterVolume * Math.sin(progress * Math.PI * 0.5);

        safeSetVolume(outgoing, outVol);
        safeSetVolume(incoming, inVol);

        if (progress < 1) {
          this.crossfadeRafId = window.requestAnimationFrame(step);
        } else {
          this.crossfadeRafId = null;
          this.isCrossfading = false;
          try {
            outgoing.pause();
            safeSetVolume(outgoing, 0);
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
   * Bật nhạc nền trực tiếp trong sự kiện onClick của người dùng.
   */
  public start(): boolean {
    const decks = this.ensureDecks();
    if (!decks) return false;

    const active = decks[this.activeDeckId];
    if (!this.canBrowserPlayM4a(active)) {
      this.failSilently();
      return false;
    }

    try {
      this.cancelFadeAnimation();
      this.cancelCrossfadeAnimation();

      const standby = decks[this.getStandbyDeckId()];
      standby.pause();
      safeSetVolume(standby, 0);

      // Mở khóa quyền phát tự động cho kênh dự phòng ngay trong thao tác bấm nút (hỗ trợ crossfade mượt trên Safari/mobile)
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

      const startFromVol = this.running ? active.volume : 0;
      safeSetVolume(active, startFromVol);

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
            this.animateVolume(active, startFromVol, this.masterVolume, FADE_IN_MS);
          })
          .catch(() => {
            this.failSilently();
          });
      } else {
        this.animateVolume(active, startFromVol, this.masterVolume, FADE_IN_MS);
      }

      return true;
    } catch {
      this.failSilently();
      return false;
    }
  }

  public stop(): void {
    if (!this.running) return;
    this.running = false;
    this.pausedForTab = false;
    this.cancelCrossfadeAnimation();
    this.emitStatus();

    const decks = this.decks;
    if (!decks) return;

    const active = decks[this.activeDeckId];
    const standby = decks[this.getStandbyDeckId()];
    try {
      standby.pause();
      safeSetVolume(standby, 0);
    } catch {
      // Bỏ qua
    }

    const curVol = active.volume;
    if (curVol > 0.005 && !active.paused) {
      this.animateVolume(active, curVol, 0, FADE_OUT_MS, () => {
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
        safeSetVolume(active, 0);
      } catch {
        // Bỏ qua
      }
    }
  }

  public pauseForHiddenTab(): void {
    if (!this.running || this.pausedForTab) return;
    this.pausedForTab = true;
    this.cancelFadeAnimation();
    this.cancelCrossfadeAnimation();

    const decks = this.decks;
    if (!decks) return;

    try {
      decks.A.pause();
      decks.B.pause();
    } catch {
      // Bỏ qua
    }
  }

  public resumeFromVisibleTab(): void {
    if (!this.running || !this.pausedForTab) return;
    this.pausedForTab = false;

    const decks = this.decks;
    if (!decks) return;

    const active = decks[this.activeDeckId];
    const standby = decks[this.getStandbyDeckId()];
    safeSetVolume(standby, 0);
    safeSetVolume(active, 0);

    try {
      const playPromise = active.play();
      if (playPromise && typeof playPromise.then === 'function') {
        void playPromise
          .then(() => {
            if (!this.running || this.pausedForTab) {
              active.pause();
              return;
            }
            this.animateVolume(active, 0, this.masterVolume, RESUME_FADE_IN_MS);
          })
          .catch(() => {
            this.failSilently();
          });
      } else {
        this.animateVolume(active, 0, this.masterVolume, RESUME_FADE_IN_MS);
      }
    } catch {
      this.failSilently();
    }
  }

  public isRunning(): boolean {
    return this.running;
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  public setMasterVolume(nextVolume: number): void {
    const clamped = clamp(nextVolume, 0, 1);
    this.masterVolume = clamped;
    if (this.decks && this.running && !this.pausedForTab && !this.isCrossfading) {
      const active = this.decks[this.activeDeckId];
      this.cancelFadeAnimation();
      safeSetVolume(active, clamped);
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

  /**
   * Công cụ nội bộ (/dev/am-thanh): nhảy tới 7 giây cuối bài để nghe thử trực tiếp đoạn crossfade nối vòng.
   */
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
