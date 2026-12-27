/** A quiet, sustained low E under the music. */

const FREQUENCY = 82.41; // E2
const LEVEL = 0.1; // -20 dB
const FADE_SECONDS = 2;

export class Drone {
  #context = null;
  #voice = null;

  start() {
    if (this.#voice) return;
    this.#context ??= new AudioContext();
    this.#context.resume();

    const oscillator = new OscillatorNode(this.#context, { frequency: FREQUENCY });
    const gain = new GainNode(this.#context, { gain: 0 });
    oscillator.connect(gain).connect(this.#context.destination);
    gain.gain.linearRampToValueAtTime(LEVEL, this.#context.currentTime + FADE_SECONDS);
    oscillator.start();
    this.#voice = { oscillator, gain };
  }

  stop() {
    if (!this.#voice) return;
    const { oscillator, gain } = this.#voice;
    const now = this.#context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, FADE_SECONDS / 5);
    oscillator.stop(now + FADE_SECONDS);
    this.#voice = null;
  }
}
