/**
 * SoundEngine — tiny 8-bit synthesiser built on the Web Audio API.
 * No audio files: every effect is made from square / triangle oscillators
 * and short white-noise bursts, then shaped with an envelope.
 */

type Wave = OscillatorType;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = false;

  /** Must be called from a user gesture at least once (browser policy). */
  init() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.32;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  setMuted(value: boolean) {
    this.muted = value;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(value ? 0 : 0.32, this.ctx.currentTime, 0.01);
    }
  }

  isMuted() {
    return this.muted;
  }

  private tone(
    freq: number,
    duration: number,
    opts: { type?: Wave; slideTo?: number; delay?: number; gain?: number } = {}
  ) {
    const ctx = this.init();
    if (!ctx || !this.master || this.muted) return;
    const { type = 'square', slideTo, delay = 0, gain = 0.5 } = opts;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + duration);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(env);
    env.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  private noise(duration: number, delay = 0, gain = 0.35, filterFreq = 1800) {
    const ctx = this.init();
    if (!ctx || !this.master || this.muted) return;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const env = ctx.createGain();
    env.gain.value = gain;
    src.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    const t0 = ctx.currentTime + delay;
    src.start(t0);
  }

  /** UI click / menu blip */
  blip() {
    this.tone(660, 0.06, { type: 'square', gain: 0.35 });
    this.tone(990, 0.05, { type: 'square', gain: 0.2, delay: 0.05 });
  }

  /** Cartridge tab select */
  select() {
    this.tone(440, 0.06, { gain: 0.3 });
    this.tone(660, 0.06, { gain: 0.3, delay: 0.06 });
    this.tone(880, 0.09, { gain: 0.3, delay: 0.12 });
  }

  /** Boot disabled / error */
  deny() {
    this.tone(200, 0.14, { type: 'sawtooth', slideTo: 90, gain: 0.35 });
  }

  /** Ball kick */
  kick() {
    this.tone(190, 0.1, { type: 'triangle', slideTo: 70, gain: 0.7 });
    this.noise(0.07, 0, 0.4, 900);
  }

  /** Referee whistle (two-tone trill) */
  whistle() {
    const base = 1860;
    for (let i = 0; i < 4; i++) {
      this.tone(base + (i % 2 ? 130 : 0), 0.09, {
        type: 'sine',
        gain: 0.4,
        delay: i * 0.085,
      });
    }
    this.tone(base + 200, 0.34, { type: 'sine', gain: 0.3, delay: 0.34 });
  }

  /** Goal cheer: rising arpeggio + crowd noise */
  goal() {
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((n, i) =>
      this.tone(n, 0.16, { type: 'square', gain: 0.34, delay: i * 0.09 })
    );
    this.noise(0.9, 0.12, 0.3, 1100);
    this.noise(0.7, 0.3, 0.22, 2400);
  }

  /** Save / miss */
  save() {
    this.tone(300, 0.18, { type: 'sawtooth', slideTo: 120, gain: 0.4 });
    this.noise(0.12, 0, 0.25, 500);
  }

  /** Champion fanfare */
  fanfare() {
    const seq: Array<[number, number]> = [
      [523, 0], [523, 0.12], [523, 0.24], [659, 0.38],
      [784, 0.55], [659, 0.72], [1046, 0.9],
    ];
    seq.forEach(([f, d]) =>
      this.tone(f, 0.2, { type: 'square', gain: 0.36, delay: d })
    );
    this.noise(1.2, 0.9, 0.3, 1500);
  }

  /** Short tick for clocks / counters */
  tick() {
    this.tone(1200, 0.03, { type: 'square', gain: 0.16 });
  }
}

export const sound = new SoundEngine();
