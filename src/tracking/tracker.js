/** Sends camera frames to the detector, always the newest one. */

import { startCamera, stopCamera } from './camera.js';
import { createDetector } from './detector.js';
import { parseResults } from './results.js';
import { StallWatch } from './stall-watch.js';

export class Tracker {
  #video;
  #onResults;
  #enabled = false;
  #detector = null;
  #stallWatch;
  #timer = 0;

  /** onStalled(count): tracking went silent, for the count-th time in a row. */
  constructor({ video, onResults, onStalled }) {
    this.#video = video;
    this.#onResults = onResults;
    this.#stallWatch = new StallWatch(onStalled);
  }

  /** Loads the detector, without the camera. Safe to call early and again after a failure. */
  prepare() {
    this.#detector ??= this.#loadDetector();
    return this.#detector;
  }

  async start() {
    await Promise.all([startCamera(this.#video), this.prepare()]);
  }

  resume() {
    this.#enabled = true;
    this.#stallWatch.restart();
    clearInterval(this.#timer);
    this.#timer = setInterval(() => this.#stallWatch.check(document.hidden), 1000);
  }

  pause() {
    this.#enabled = false;
    clearInterval(this.#timer);
  }

  /** Drops the camera and the detector, so the next start() makes new ones. */
  async reset() {
    this.pause();
    stopCamera(this.#video);
    const detector = this.#detector;
    this.#detector = null;
    (await detector)?.stop();
  }

  async #loadDetector() {
    try {
      const detector = await createDetector();
      this.#feed(detector);
      return detector;
    } catch (err) {
      this.#detector = null; // let the next call try again
      throw err;
    }
  }

  /** Gives the detector the newest frame, then at once the next if one came in meanwhile. */
  #feed(detector) {
    const video = this.#video;
    let busy = false;
    let frameWaiting = false;

    const hasWork = () => this.#enabled && frameWaiting && video.readyState >= 2;
    const analyse = async () => {
      if (busy) return;
      busy = true;
      while (hasWork()) {
        frameWaiting = false;
        await this.#analyseFrame(detector);
      }
      busy = false;
    };

    const watch = () => (video.requestVideoFrameCallback ? video.requestVideoFrameCallback(next) : requestAnimationFrame(next));
    const next = () => {
      if (detector.stopped) return;
      watch();
      frameWaiting = true;
      analyse();
    };
    watch();
  }

  async #analyseFrame(detector) {
    try {
      const results = parseResults(await detector.detect(this.#video));
      this.#stallWatch.answered();
      if (this.#enabled) this.#onResults(results); // may have been paused meanwhile
    } catch (err) {
      console.warn('Tracking frame error:', err.message);
    }
  }
}
