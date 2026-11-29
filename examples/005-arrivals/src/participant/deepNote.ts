// Adapted from polislike-partykit-reaction-canvas's arrival canvas, itself after
// https://patcon.github.io/thx-deep-note/thx-2021-js1024.html (Joe Maffei, JS1024 2021).

import { FADE_OUT_S, SUSTAIN_MS } from '../room/arrivalRoom.ts';

/** Partial levels from a cello sample (divided by 1000 when used). */
const PARTIAL_LEVELS = Float32Array.of(0, 500, 331, 52, 83, 8, 4, 30, 28, 23, 9, 4, 3, 8, 5, 6);
/** Harmonic multipliers of the base: a D-major chord across four octaves. */
const MULTIPLIERS = Float32Array.of(1, 1, 1, 2, 2, 2, 2, 3, 3, 4, 4, 4, 4, 6, 6, 8, 8, 8, 12, 12, 12, 16, 16, 16, 24, 24, 24, 32, 32, 40);
const BASE_FREQ = 37.5;
const MAX_GAIN = 0.75;
/** Where the fade ends before cutting to silence: about 60 dB down, and an exponential ramp can't reach 0. */
const FADE_FLOOR = 0.001;


interface Voice {
  osc: OscillatorNode;
  initFreq: number;
  finalFreq: number;
}

/** A voice's pitch at `fill` (0 to 1): from its random start to its note in the chord. */
export function voiceFrequency(initFreq: number, finalFreq: number, fill: number): number {
  return initFreq + (finalFreq - initFreq) * fill;
}

/**
 * The deep note: thirty voices that start as a random cluster around 200–300 Hz and glide into one
 * chord as the room fills. `follow` tracks the fill; `finale` lands the chord, holds it, then fades.
 */
export class DeepNote {
  #ctx: AudioContext;
  #master: GainNode;
  #voices: Array<Voice>;
  #fade: ReturnType<typeof setTimeout> | null = null;

  constructor(ctx: AudioContext) {
    this.#ctx = ctx;
    this.#master = ctx.createGain();
    this.#master.gain.value = 0;
    this.#master.connect(ctx.destination);
    this.#voices = Array.from(MULTIPLIERS, (multiplier) => this.#voice(multiplier));
  }

  /** Pitches and volume follow how full the room is. */
  follow(fill: number): void {
    this.#cancelFade();
    this.#glide(fill, fill * MAX_GAIN);
  }

  /**
   * The full chord, held for `SUSTAIN_MS`, then faded out over `FADE_OUT_S`. The fade is exponential, losing
   * the same decibels each second as a chord ringing out does; a linear one sounds like it drops away at the end.
   */
  finale(): void {
    this.#cancelFade();
    this.#glide(1, MAX_GAIN);
    this.#fade = setTimeout(() => {
      const gain = this.#master.gain;
      const now = this.#ctx.currentTime;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(Math.max(gain.value, FADE_FLOOR), now);
      gain.exponentialRampToValueAtTime(FADE_FLOOR, now + FADE_OUT_S);
      gain.setValueAtTime(0, now + FADE_OUT_S);
    }, SUSTAIN_MS);
  }

  silence(): void {
    this.#cancelFade();
    this.#master.gain.setTargetAtTime(0, this.#ctx.currentTime, 0.2);
  }

  dispose(): void {
    this.#cancelFade();
    for (const { osc } of this.#voices) {
      osc.stop();
      osc.disconnect();
    }
    this.#master.disconnect();
  }

  #glide(fill: number, gain: number): void {
    const now = this.#ctx.currentTime;
    for (const { osc, initFreq, finalFreq } of this.#voices) {
      osc.frequency.setTargetAtTime(voiceFrequency(initFreq, finalFreq, fill), now, 1);
    }
    this.#master.gain.cancelScheduledValues(now);
    this.#master.gain.setTargetAtTime(gain, now, 0.5);
  }

  #cancelFade(): void {
    if (this.#fade !== null) {
      clearTimeout(this.#fade);
      this.#fade = null;
    }
  }

  #voice(multiplier: number): Voice {
    const ctx = this.#ctx;
    const phase = Math.random() * 45;
    const real = PARTIAL_LEVELS.map((v, i) => (-v / 1e3) * Math.sin(phase * i));
    const imag = PARTIAL_LEVELS.map((v, i) => (v / 1e3) * Math.cos(phase * i));
    const initFreq = 200 + Math.random() * 100;
    const finalFreq = BASE_FREQ * multiplier * (1 + Math.random() * 0.02);

    const osc = ctx.createOscillator();
    osc.setPeriodicWave(ctx.createPeriodicWave(real, imag));
    osc.frequency.value = initFreq;
    const gain = ctx.createGain();
    gain.gain.value = 1 / MULTIPLIERS.length;
    const panner = ctx.createStereoPanner();
    panner.pan.value = 1 - Math.random() * 2;
    osc.connect(gain).connect(panner).connect(this.#master);
    osc.start();
    return { finalFreq, initFreq, osc };
  }
}
