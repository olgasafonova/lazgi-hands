/**
 * The picture behind Perform mode: ikat below, live hands and arms on top.
 *
 * visualizer.js draws the ikat motifs and holds the look of the original site.
 * ikat.js decides when and where they are shown.
 */

import { loadScript } from '../load-script.js';
import { follow } from './follow.js';
import { Ikat } from './ikat.js';
import { mirror } from './mirror.js';
import { drawArms, drawHand } from './skeleton.js';
import { Visualizer } from './visualizer.js';

const P5 = 'https://cdn.jsdelivr.net/npm/p5@1.9.0/lib/p5.min.js';
const LOAD_ERROR = 'The ikat drawing could not be downloaded. Check your connection or ad blocker.';
const FRAME = 1000 / 60;
const NOTHING = { hands: [], arms: null };

// Phones limit how much memory a page may use for drawing.
const ikatDensity = (width) => (width < 1000 ? Math.min(devicePixelRatio, 2) : devicePixelRatio);

export class Stage {
  #container;
  #canvas;
  #ctx;
  #ikat = null;
  #running = false;
  #request = 0;
  #tracked = NOTHING; // where the camera last saw the dancer
  #drawn = NOTHING; // where the dancer is on screen, gliding towards #tracked
  #lastPicture = 0;

  constructor(container) {
    this.#container = container;
    this.#canvas = container.querySelector('#hands-canvas');
    this.#ctx = this.#canvas.getContext('2d');
    new ResizeObserver(() => this.#resize()).observe(container);
  }

  /** Loads p5.js. Safe to call early and again after a failure. */
  prepare() {
    return loadScript(P5, LOAD_ERROR);
  }

  async start() {
    this.#running = true;
    await this.prepare();
    if (!this.#running) return; // back to Watch while p5 was loading
    if (!this.#ikat) this.#createIkat();
    cancelAnimationFrame(this.#request);
    this.#lastPicture = performance.now();
    this.#ikat.reset(this.#lastPicture);
    this.#request = requestAnimationFrame(this.#tick);
  }

  stop() {
    this.#running = false;
    cancelAnimationFrame(this.#request);
    this.#tracked = this.#drawn = NOTHING;
    this.#clearHands();
    this.#ikat?.reset(performance.now());
  }

  update(results) {
    const { hands, arms } = mirror(results);
    // Like the original: arms stay where they were when the camera loses them.
    this.#tracked = { hands, arms: arms ?? this.#tracked.arms };
  }

  #createIkat() {
    const visualizer = new Visualizer({ container: this.#container });
    this.#ikat = new Ikat(this.#container.querySelector('#ikat-canvas'), visualizer);
    this.#resize();
  }

  #tick = (time) => {
    this.#request = requestAnimationFrame(this.#tick);
    const frames = Math.max(time - this.#lastPicture, 0) / FRAME;
    this.#lastPicture = time;
    this.#drawn = follow(this.#drawn, this.#tracked, frames);
    this.#ikat.draw(time, this.#drawn.hands);
    this.#drawHands();
  };

  #drawHands() {
    const { clientWidth: width, clientHeight: height } = this.#container;
    const project = ({ x, y }) => [x * width, y * height];
    this.#clearHands();
    if (this.#drawn.arms) drawArms(this.#ctx, this.#drawn.arms, project);
    for (const hand of this.#drawn.hands) drawHand(this.#ctx, hand, project);
  }

  #clearHands() {
    // Set every time: a graphics restart in the browser forgets it.
    this.#ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    this.#ctx.clearRect(0, 0, this.#container.clientWidth, this.#container.clientHeight);
  }

  #resize() {
    const { clientWidth: width, clientHeight: height } = this.#container;
    this.#canvas.width = Math.round(width * devicePixelRatio);
    this.#canvas.height = Math.round(height * devicePixelRatio);
    this.#ikat?.resize(width, height, ikatDensity(width));
  }
}
