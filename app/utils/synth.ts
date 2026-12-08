/**
 * A small synth made in the browser with the Web Audio API. Three
 * sequencers share one 16-step loop: the staff lines hold the melody, the
 * grooves of the record hold the bass, and the drum machine holds the
 * drums. No sound files. An analyser splits what is playing into five
 * bands, one for each line, and every melody note is reported.
 */

const LOOKAHEAD = 0.12;

/* D minor pentatonic. Each staff line has one melody note, low to high */
export const MELODY_NOTES = [196.0, 220.0, 261.63, 293.66, 349.23];
/* Each groove of the record has one bass note, inside to outside */
export const BASS_NOTES = [65.41, 73.42, 87.31, 98.0, 110.0];

/* A step holds the line or groove that sounds on it, or -1 for a rest */
export type Notes = number[];

export function defaultMelody(): Notes {
  return [3, -1, 4, 3, -1, 2, 3, -1, 4, -1, 4, 3, 2, -1, 1, -1];
}

export function defaultBass(): Notes {
  return [1, -1, -1, -1, 2, -1, -1, -1, 0, -1, -1, -1, 3, -1, 2, -1];
}

export const DRUMS = ['kick', 'snare', 'hat', 'clap'] as const;
export type Drum = (typeof DRUMS)[number];
export type Pattern = Record<Drum, boolean[]>;

const steps = (on: number[]) => Array.from({ length: 16 }, (_, i) => on.includes(i));

export function defaultPattern(): Pattern {
  return {
    kick: steps([0, 6, 8, 11]),
    snare: steps([4, 12]),
    hat: steps([0, 2, 4, 6, 8, 10, 12, 14]),
    clap: steps([15])
  };
}

export interface NoteEvent {
  line: number;
  at: number;
  /* Where along the line the note starts, 0 to 1; only plucked notes have one */
  from?: number;
  /* The step a sequenced note sits on */
  step?: number;
}

export class Synth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private seqBus: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private bins: Uint8Array<ArrayBuffer> | null = null;
  private noise: AudioBuffer | null = null;
  private timer = 0;
  private step = 0;
  private next = 0;
  private listeners: ((n: NoteEvent) => void)[] = [];
  private stepListeners: ((step: number) => void)[] = [];
  /* When each recent step started, to know where in the bar the music is */
  private marks: { at: number; step: number; len: number }[] = [];
  playing = false;
  bpm = 92;
  tonal = true;
  pattern: Pattern = defaultPattern();
  melody: Notes = defaultMelody();
  bass: Notes = defaultBass();

  /* Settings from the drum machine; they apply from the next step */
  setPattern(p: Pattern) {
    this.pattern = p;
  }

  setBpm(v: number) {
    this.bpm = v;
  }

  setTonal(on: boolean) {
    this.tonal = on;
  }

  /* Put a note on a step, or take it off if that note is already there */
  toggleMelody(step: number, line: number) {
    this.melody = this.melody.map((n, i) => (i === step ? (n === line ? -1 : line) : n));
    return this.melody[step] === line;
  }

  toggleBass(step: number, groove: number) {
    this.bass = this.bass.map((n, i) => (i === step ? (n === groove ? -1 : groove) : n));
    return this.bass[step] === groove;
  }

  /* Where the loop is, as a step with a fraction, or -1 when stopped */
  position() {
    if (!this.ctx || !this.playing) return -1;
    const now = this.ctx.currentTime;
    for (let i = this.marks.length - 1; i >= 0; i--) {
      const m = this.marks[i]!;
      if (m.at <= now) return (m.step + Math.min(1, (now - m.at) / m.len)) % 16;
    }
    return -1;
  }

  /* Returns a function that stops listening */
  onNote(fn: (n: NoteEvent) => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  /* Called with the step that is sounding right now, -1 when stopped */
  onStep(fn: (step: number) => void) {
    this.stepListeners.push(fn);
    return () => {
      this.stepListeners = this.stepListeners.filter((l) => l !== fn);
    };
  }

  /* The audio graph is made on the first click, as browsers require */
  private async ensure() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.seqBus = this.ctx.createGain();
      this.seqBus.gain.value = 0;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.82;
      this.bins = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.seqBus.connect(this.master);
      this.master.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    await this.ctx.resume();
    return this.ctx;
  }

  async start() {
    const ctx = await this.ensure();
    const now = ctx.currentTime;
    this.seqBus!.gain.cancelScheduledValues(now);
    this.seqBus!.gain.setTargetAtTime(1, now, 0.12);
    this.next = now + 0.05;
    this.step = 0;
    this.marks = [];
    this.playing = true;
    this.schedule();
  }

  stop() {
    if (!this.ctx || !this.seqBus) return;
    this.playing = false;
    window.clearTimeout(this.timer);
    this.seqBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    this.stepListeners.forEach((fn) => fn(-1));
  }

  /* A single melody note, as when someone taps a line */
  async pluck(line: number, from = 0) {
    const ctx = await this.ensure();
    const at = ctx.currentTime + 0.005;
    this.voice(MELODY_NOTES[line]!, at, 'triangle', 0.32, 1.2, 3200, this.master!);
    this.voice(MELODY_NOTES[line]! * 2, at, 'sine', 0.06, 0.5, 6000, this.master!);
    this.listeners.forEach((fn) => fn({ line, at, from }));
  }

  /* A single bass note, as when someone taps a groove */
  async pluckBass(groove: number) {
    const ctx = await this.ensure();
    this.bassVoice(BASS_NOTES[groove]!, ctx.currentTime + 0.005, 0.6, this.master!);
  }

  /* Five bands from low to high, each 0 to 1 */
  bands(out: Float32Array) {
    if (!this.analyser || !this.bins || this.ctx?.state !== 'running') {
      out.fill(0);
      return;
    }
    this.analyser.getByteFrequencyData(this.bins);
    const edges = [1, 4, 8, 14, 24, 40];
    for (let b = 0; b < 5; b++) {
      let sum = 0;
      for (let i = edges[b]!; i < edges[b + 1]!; i++) sum += this.bins[i]!;
      /* A curve keeps quiet bands calm and loud ones from flooding the picture */
      out[b] = Math.pow(Math.min(1, sum / (edges[b + 1]! - edges[b]!) / 255), 1.8);
    }
  }

  private schedule() {
    if (!this.ctx || !this.playing) return;
    const stepLength = 60 / this.bpm / 4;
    while (this.next < this.ctx.currentTime + LOOKAHEAD) {
      this.play(this.step % 16, this.next, stepLength);
      this.marks.push({ at: this.next, step: this.step % 16, len: stepLength });
      if (this.marks.length > 8) this.marks.shift();
      this.next += stepLength;
      this.step += 1;
    }
    this.timer = window.setTimeout(() => this.schedule(), 25);
  }

  private later(at: number, fn: () => void) {
    window.setTimeout(fn, Math.max(0, (at - this.ctx!.currentTime) * 1000));
  }

  private play(i: number, at: number, step: number) {
    const bus = this.seqBus!;
    this.later(at, () => this.stepListeners.forEach((fn) => fn(i)));

    if (this.tonal) {
      const line = this.melody[i]!;
      if (line >= 0) {
        this.voice(MELODY_NOTES[line]!, at, 'triangle', 0.18, step * 3.6, 2400, bus);
        this.later(at, () => this.listeners.forEach((fn) => fn({ line, at, step: i })));
      }
      const groove = this.bass[i]!;
      if (groove >= 0) this.bassVoice(BASS_NOTES[groove]!, at, step * 6, bus);
    }

    if (this.pattern.kick[i]) this.kick(at);
    if (this.pattern.snare[i]) this.snare(at);
    if (this.pattern.hat[i]) this.hat(at);
    if (this.pattern.clap[i]) this.clap(at);
  }

  private voice(
    freq: number,
    at: number,
    type: OscillatorType,
    peak: number,
    length: number,
    cutoff: number,
    out: AudioNode
  ) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(peak, at + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(filter).connect(env).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }

  /* A round bass: a sine with a little saw on top for the edge */
  private bassVoice(freq: number, at: number, length: number, out: AudioNode) {
    this.voice(freq, at, 'sine', 0.42, length, 600, out);
    this.voice(freq, at, 'sawtooth', 0.06, length * 0.7, 420, out);
  }

  /* A sine that drops fast in pitch */
  private kick(at: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.frequency.setValueAtTime(150, at);
    osc.frequency.exponentialRampToValueAtTime(42, at + 0.14);
    env.gain.setValueAtTime(0.9, at);
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.4);
    osc.connect(env).connect(this.seqBus!);
    osc.start(at);
    osc.stop(at + 0.45);
  }

  private burst(at: number, length: number, type: BiquadFilterType, freq: number, peak: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    src.buffer = this.noise;
    filter.type = type;
    filter.frequency.value = freq;
    env.gain.setValueAtTime(peak, at);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(filter).connect(env).connect(this.seqBus!);
    src.start(at, Math.random() * 0.5);
    src.stop(at + length + 0.02);
  }

  private snare(at: number) {
    this.burst(at, 0.18, 'highpass', 1400, 0.5);
    this.voice(190, at, 'triangle', 0.3, 0.1, 2000, this.seqBus!);
  }

  private hat(at: number) {
    this.burst(at, 0.05, 'highpass', 7500, 0.22);
  }

  /* Three quick bursts, like hands that do not clap quite together */
  private clap(at: number) {
    [0, 0.012, 0.024].forEach((o) => this.burst(at + o, 0.12, 'bandpass', 1500, 0.45));
  }
}
