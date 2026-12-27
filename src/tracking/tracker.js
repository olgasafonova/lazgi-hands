/** Feeds camera frames to MediaPipe Holistic, one new frame at a time. */

import { startCamera } from './camera.js';
import { createHolistic } from './holistic.js';
import { parseResults } from './results.js';

export class Tracker {
  #video;
  #onResults;
  #enabled = false;
  #model = null;

  constructor({ video, onResults }) {
    this.#video = video;
    this.#onResults = onResults;
  }

  /** Starts camera and model. Safe to call again, also after a failure. */
  async start() {
    await startCamera(this.#video);
    this.#model ??= this.#loadModel();
    await this.#model;
  }

  resume() {
    this.#enabled = true;
  }

  pause() {
    this.#enabled = false;
  }

  async #loadModel() {
    try {
      const holistic = await createHolistic();
      holistic.onResults((results) => {
        if (this.#enabled) this.#onResults(parseResults(results));
      });
      this.#scheduleFrame(holistic);
    } catch (err) {
      this.#model = null; // let the next start() try again
      throw err;
    }
  }

  #scheduleFrame(holistic) {
    const next = () => this.#processFrame(holistic);
    // Fires once per camera frame, so no frame is analysed twice.
    if (this.#video.requestVideoFrameCallback) this.#video.requestVideoFrameCallback(next);
    else requestAnimationFrame(next);
  }

  async #processFrame(holistic) {
    if (this.#enabled && this.#video.readyState >= 2) {
      await holistic.send({ image: this.#video }).catch((err) => console.warn('Tracking frame error:', err.message));
    }
    this.#scheduleFrame(holistic);
  }
}
