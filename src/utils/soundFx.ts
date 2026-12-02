let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctor) audioCtx = new Ctor();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.06,
  delay = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const soundFx = {
  step(enabled: boolean): void {
    if (!enabled) return;
    playTone(520, 0.07, 'sine', 0.045);
  },
  discover(enabled: boolean): void {
    if (!enabled) return;
    playTone(660, 0.09, 'triangle', 0.05);
  },
  stale(enabled: boolean): void {
    if (!enabled) return;
    playTone(300, 0.1, 'sawtooth', 0.035);
  },
  victory(enabled: boolean): void {
    if (!enabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playTone(f, 0.18, 'triangle', 0.065, i * 0.09);
    });
  },
  failure(enabled: boolean): void {
    if (!enabled) return;
    [340, 260, 190].forEach((f, i) => {
      playTone(f, 0.18, 'sawtooth', 0.05, i * 0.11);
    });
  },
};

