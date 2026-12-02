// Sunpatch Hollow's sounds are all synthesized with WebAudio — no audio files. A soft
// pop for planting, a noise-wash for watering, a happy arpeggio for harvest, a coin ding
// at the market stall, and a two-note lullaby when the gardener sleeps. The context is
// created lazily on the first user gesture, as browsers require.

export class SoundKit {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  /** Create (or resume) the audio context; call from any pointer/key handler. */
  unlock() {
    if (this.ctx === null) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  /** One oscillator note with a quick envelope. */
  tone(freq, dur, { type = 'sine', vol = 0.5, slide = 0, delay = 0 } = {}) {
    if (this.ctx === null || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** Filtered noise burst — water, spray mist, rustling leaves. */
  noise(dur, { freq = 1200, vol = 0.3, delay = 0, sweep = 0 } = {}) {
    if (this.ctx === null || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t0);
    if (sweep !== 0) filter.frequency.exponentialRampToValueAtTime(Math.max(60, freq + sweep), t0 + dur);
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  plant() {
    this.tone(300, 0.12, { type: 'triangle', vol: 0.5, slide: 260 });
    this.noise(0.08, { freq: 500, vol: 0.12 });
  }

  water() {
    this.noise(0.5, { freq: 1500, vol: 0.32, sweep: -700 });
    this.tone(700, 0.3, { type: 'sine', vol: 0.06, slide: -250 });
  }

  spray() {
    this.noise(0.32, { freq: 3200, vol: 0.22 });
  }

  harvest() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => this.tone(freq, 0.22, { type: 'triangle', vol: 0.4, delay: i * 0.07 }));
  }

  coin() {
    this.tone(1318.5, 0.1, { type: 'square', vol: 0.16 });
    this.tone(1760, 0.24, { type: 'square', vol: 0.16, delay: 0.08 });
  }

  denied() {
    this.tone(160, 0.16, { type: 'sawtooth', vol: 0.14, slide: -40 });
  }

  click() {
    this.tone(880, 0.05, { type: 'triangle', vol: 0.2 });
  }

  sleep() {
    const notes = [392, 329.63, 261.63];
    notes.forEach((freq, i) => this.tone(freq, 0.4, { type: 'sine', vol: 0.3, delay: i * 0.16 }));
  }

  dawn() {
    const notes = [261.63, 329.63, 392, 523.25];
    notes.forEach((freq, i) => this.tone(freq, 0.25, { type: 'sine', vol: 0.22, delay: i * 0.09 }));
  }
}
