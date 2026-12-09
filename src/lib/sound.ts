let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const AudioCtx =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume();
  }
  return sharedAudioContext;
}

/**
 * Tạo tiếng khánh đồng cổ phong Phương Đông rất khẽ bằng Web Audio API
 * khi người dùng đã chủ động bật nút loa.
 */
export function playAntiqueChime(): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const now = ctx.currentTime;
  const fundamental = 528;
  const overtone = 792;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
  masterGain.connect(ctx.destination);

  const osc1 = ctx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(fundamental, now);
  osc1.connect(masterGain);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.3, now);
  overtoneGain.connect(masterGain);

  const osc2 = ctx.createOscillator();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(overtone, now);
  osc2.connect(overtoneGain);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.95);
  osc2.stop(now + 0.95);
}
