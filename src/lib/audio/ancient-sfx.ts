'use client';

/**
 * Âm thanh tương tác cổ phong gọn nhẹ (tách độc lập khỏi nhạc nền .m4a):
 * - Chuyển tab / chọn cung: gảy 1 nốt đàn tranh Karplus-Strong (D4 hoặc A4 theo điệu Vũ).
 * - Tung đồng xu: 2–3 tiếng "keng" kim loại họa âm cao tắt trong 0.15–0.3s, lệch nhau vài chục ms.
 * - Đủ 6 hào / lập xong lá số: chuông đồng cổ + tiếng "bộp" trầm (noise lowpass 155Hz) giống đóng ấn.
 * - Giới hạn tối đa 1 âm mỗi 300ms, tự disconnect mọi node khi phát xong, tắt êm nếu trình duyệt chặn.
 */

const MIN_SFX_INTERVAL_MS = 300;
let lastSfxTimestamp = 0;

/** Chỉ dùng nốt D4 và A4 của điệu Vũ (D F G A C) */
const TAB_PLUCK_NOTES = [293.66, 440.0] as const;

/** Họa âm không nguyên cho chuông đồng cổ */
const BELL_INHARMONIC_RATIOS = [1.0, 2.76, 5.4, 8.93, 11.4] as const;

let sfxCtx: AudioContext | null = null;
let sfxOutputBus: GainNode | null = null;
let sfxNoiseBuffer: AudioBuffer | null = null;
const karplusCache = new Map<number, AudioBuffer>();

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function canTriggerSfx(): boolean {
  if (typeof window === 'undefined') return false;
  const now = Date.now();
  if (now - lastSfxTimestamp < MIN_SFX_INTERVAL_MS) {
    return false;
  }
  lastSfxTimestamp = now;
  return true;
}

function disconnectAll(...nodes: Array<AudioNode | null | undefined>): void {
  for (const n of nodes) {
    if (!n) continue;
    try {
      n.disconnect();
    } catch {
      // Bỏ qua nếu đã ngắt kết nối
    }
  }
}

function getSfxBus(): { ctx: AudioContext; destination: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!sfxCtx) {
      const Ctor = getAudioContextCtor();
      if (!Ctor) return null;
      sfxCtx = new Ctor();
    }
    if (!sfxOutputBus) {
      const now = sfxCtx.currentTime;
      const limiter = sfxCtx.createDynamicsCompressor();
      limiter.threshold.setValueAtTime(-6, now);
      limiter.knee.setValueAtTime(6, now);
      limiter.ratio.setValueAtTime(12, now);
      limiter.attack.setValueAtTime(0.003, now);
      limiter.release.setValueAtTime(0.18, now);
      limiter.connect(sfxCtx.destination);

      const master = sfxCtx.createGain();
      master.gain.setValueAtTime(0.55, now);
      master.connect(limiter);
      sfxOutputBus = master;
    }
    return { ctx: sfxCtx, destination: sfxOutputBus };
  } catch {
    return null;
  }
}

function getWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sfxNoiseBuffer) return sfxNoiseBuffer;
  const length = Math.floor(ctx.sampleRate * 0.4);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  sfxNoiseBuffer = buffer;
  return buffer;
}

function getKarplusBuffer(ctx: AudioContext, freq: number): AudioBuffer {
  const key = Math.round(freq * 100);
  const cached = karplusCache.get(key);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * 2.2);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const out = buffer.getChannelData(0);

  const exactPeriod = sampleRate / freq;
  const periodInt = Math.max(8, Math.floor(exactPeriod));
  const frac = exactPeriod - periodInt;

  const ring = new Float32Array(periodInt + 2);
  let lp = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const rnd = Math.random() * 2 - 1;
    lp = lp * 0.55 + rnd * 0.45;
    ring[i] = lp;
  }

  let idx = 0;
  let prev = 0;
  let maxAbs = 0.0001;
  const ringLen = periodInt + 1;
  for (let i = 0; i < length; i += 1) {
    const cur = ring[idx];
    const nextIdx = (idx + 1) % ringLen;
    const interp = cur * (1 - frac) + ring[nextIdx] * frac;
    const filtered = 0.5 * (interp + prev) * 0.995;
    prev = interp;
    out[i] = interp;
    if (Math.abs(interp) > maxAbs) maxAbs = Math.abs(interp);
    ring[idx] = filtered;
    idx = nextIdx;
  }

  const fadeOut = Math.min(4400, Math.floor(sampleRate * 0.1));
  for (let i = 0; i < length; i += 1) {
    let v = (out[i] / maxAbs) * 0.85;
    if (i > length - fadeOut) {
      v *= (length - i) / fadeOut;
    }
    out[i] = v;
  }

  karplusCache.set(key, buffer);
  return buffer;
}

function runWhenReady(ctx: AudioContext, action: () => void): void {
  if (ctx.state === 'suspended') {
    void ctx
      .resume()
      .then(action)
      .catch(() => {
        // Im lặng khi trình duyệt chặn âm thanh
      });
  } else {
    action();
  }
}

/** Mở khóa nhẹ ngữ cảnh âm thanh tương tác khi người dùng bấm nút loa */
export function primeSfxEngine(): void {
  const bus = getSfxBus();
  if (!bus) return;
  if (bus.ctx.state === 'suspended') {
    void bus.ctx.resume().catch(() => {
      // Im lặng
    });
  }
}

/**
 * 1. Chuyển tab hoặc chọn cung: gảy một nốt đàn tranh Karplus-Strong nhẹ (D4 hoặc A4), có luyến nhẹ.
 */
export function playGuzhengPluck(): void {
  if (!canTriggerSfx()) return;
  const bus = getSfxBus();
  if (!bus) return;

  runWhenReady(bus.ctx, () => {
    try {
      const { ctx, destination } = bus;
      const now = ctx.currentTime + 0.005;
      const freq =
        TAB_PLUCK_NOTES[Math.floor(Math.random() * TAB_PLUCK_NOTES.length)];

      const src = ctx.createBufferSource();
      src.buffer = getKarplusBuffer(ctx, freq);
      src.detune.setValueAtTime(-65, now);
      src.detune.setTargetAtTime(0, now, 0.05);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.32, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

      src.connect(filter);
      filter.connect(env);
      env.connect(destination);
      src.onended = () => disconnectAll(src, filter, env);

      src.start(now);
    } catch {
      // Tắt êm
    }
  });
}

/**
 * 2. Tung đồng xu: 2–3 tiếng "keng" kim loại ngắn (họa âm cao, tắt trong 0.15–0.3s),
 * lệch thời gian ngẫu nhiên vài chục ms.
 */
export function playCoinToss(): void {
  if (!canTriggerSfx()) return;
  const bus = getSfxBus();
  if (!bus) return;

  runWhenReady(bus.ctx, () => {
    try {
      const { ctx, destination } = bus;
      const now = ctx.currentTime + 0.01;
      const clinkCount = Math.random() < 0.35 ? 2 : 3;
      const metallicPartials = [1.0, 1.62, 2.48, 3.37];

      let offsetSec = 0;
      for (let c = 0; c < clinkCount; c += 1) {
        const t0 = now + offsetSec;
        const baseFreq = 2050 + Math.random() * 520;
        const decay = 0.16 + Math.random() * 0.13;

        metallicPartials.forEach((ratio, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq * ratio, t0);

          const g = ctx.createGain();
          const peak = 0.11 / (idx + 1);
          const partialDur = Math.max(0.11, decay - idx * 0.025);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(peak, t0 + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + partialDur);

          osc.connect(g);
          g.connect(destination);
          osc.onended = () => disconnectAll(osc, g);

          osc.start(t0);
          osc.stop(t0 + partialDur + 0.03);
        });

        offsetSec += 0.045 + Math.random() * 0.05;
      }
    } catch {
      // Tắt êm
    }
  });
}

/**
 * 3. Đủ 6 hào hoặc lập xong lá số:
 * tiếng chuông đồng cổ ngân vang kết hợp tiếng "bộp" trầm (noise lowpass 155Hz) giống đóng ấn.
 */
export function playRitualChimeAndSeal(): void {
  if (!canTriggerSfx()) return;
  const bus = getSfxBus();
  if (!bus) return;

  runWhenReady(bus.ctx, () => {
    try {
      const { ctx, destination } = bus;
      const now = ctx.currentTime + 0.01;

      // Tiếng "bộp" trầm đóng ấn
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = getWhiteNoiseBuffer(ctx);

      const sealFilter = ctx.createBiquadFilter();
      sealFilter.type = 'lowpass';
      sealFilter.frequency.setValueAtTime(155, now);
      sealFilter.Q.setValueAtTime(1.2, now);

      const sealGain = ctx.createGain();
      sealGain.gain.setValueAtTime(0.0001, now);
      sealGain.gain.linearRampToValueAtTime(0.5, now + 0.012);
      sealGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      noiseSrc.connect(sealFilter);
      sealFilter.connect(sealGain);
      sealGain.connect(destination);
      noiseSrc.onended = () => disconnectAll(noiseSrc, sealFilter, sealGain);

      noiseSrc.start(now);
      noiseSrc.stop(now + 0.25);

      // Chuông đồng cổ nốt D4 (293.66Hz) ngân vang
      const bellStart = now + 0.07;
      const baseFreq = 293.66;
      const durations = [4.2, 3.1, 2.2, 1.5, 1.1];
      const weights = [0.2, 0.12, 0.07, 0.035, 0.018];

      BELL_INHARMONIC_RATIOS.forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * ratio, bellStart);

        const g = ctx.createGain();
        const peak = weights[idx] ?? 0.02;
        const dur = durations[idx] ?? 1.8;
        g.gain.setValueAtTime(0.0001, bellStart);
        g.gain.linearRampToValueAtTime(peak, bellStart + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, bellStart + dur);

        osc.connect(g);
        g.connect(destination);
        osc.onended = () => disconnectAll(osc, g);

        osc.start(bellStart);
        osc.stop(bellStart + dur + 0.06);
      });
    } catch {
      // Tắt êm
    }
  });
}
