/** Sends camera frames to the detector, one new frame at a time. */

import { startCamera } from './camera.js';
import { createDetector } from './detector.js';
import { parseResults } from './results.js';

export class Tracker {
  #video;
  #onResults;
  #enabled = false;
  #detector = null;

  constructor({ video, onResults }) {
    this.#video = video;
    this.#onResults = onResults;
  }

  /** Starts camera and detector. Safe to call again, also after a failure. */
  async start() {
    await startCamera(this.#video);
    this.#detector ??= this.#loadDetector();
    await this.#detector;
  }

  resume() {
    this.#enabled = true;
  }

  pause() {
    this.#enabled = false;
  }

  async #loadDetector() {
    try {
      this.#scheduleFrame(await createDetector());
    } catch (err) {
      this.#detector = null; // let the next start() try again
      throw err;
    }
  }

  #scheduleFrame(detector) {
    const next = () => this.#processFrame(detector);
    // Fires once per camera frame, so no frame is analysed twice.
    if (this.#video.requestVideoFrameCallback) this.#video.requestVideoFrameCallback(next);
    else requestAnimationFrame(next);
  }

  async #processFrame(detector) {
    if (this.#enabled && this.#video.readyState >= 2) {
      try {
        const results = parseResults(await detector.detect(this.#video));
        if (this.#enabled) this.#onResults(results); // may have been paused meanwhile
      } catch (err) {
        console.warn('Tracking frame error:', err.message);
      }
    }
    this.#scheduleFrame(detector);
  }
}
