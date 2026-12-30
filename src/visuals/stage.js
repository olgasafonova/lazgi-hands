/** The canvas behind Perform mode: falling motifs and the skeleton on top. */

import { follow } from './follow.js';
import { createMotifSprite } from './motif-sprite.js';
import { Motifs } from './motifs.js';
import { BACKGROUND, rgba } from './palette.js';
import { createProjection } from './projection.js';
import { chance } from './random.js';
import { FINGERTIPS, drawArms, drawHand } from './skeleton.js';

const MAX_PIXEL_RATIO = 2;
const SPAWN_CHANCE = 0.05; // per fingertip per 60th of a second
const FULL_SIZE_WIDTH = 700; // motifs shrink on screens narrower than this
const NOTHING = { hands: [], arms: null, frame: { width: 4, height: 3 } };

export class Stage {
  #canvas;
  #ctx;
  #motifs = new Motifs(createMotifSprite);
  #view = { width: 0, height: 0 };
  #tracked = NOTHING; // where the camera last saw the hands
  #drawn = NOTHING; // where they are on screen, gliding towards #tracked
  #project = null;
  #request = 0;
  #lastTime = 0;

  constructor(canvas) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext('2d', { alpha: false });
    new ResizeObserver(() => this.#resize()).observe(canvas);
  }

  start() {
    if (this.#request) return;
    this.#lastTime = performance.now();
    this.#request = requestAnimationFrame(this.#tick);
  }

  stop() {
    cancelAnimationFrame(this.#request);
    this.#request = 0;
    this.#motifs.clear();
    this.#tracked = NOTHING;
    this.#drawn = NOTHING;
    this.#paintBackground();
  }

  /** Takes new tracking results. They arrive less often than pictures are drawn. */
  update(results) {
    this.#tracked = results;
    this.#project = createProjection(results.frame, this.#view);
  }

  #tick = (time) => {
    // After a stall (tab hidden, slow frame) move on gently instead of jumping.
    const frames = Math.min(Math.max(time - this.#lastTime, 0) / (1000 / 60), 4);
    this.#lastTime = time;
    this.#drawn = follow(this.#drawn, this.#tracked, frames);
    this.#motifs.prepare();
    this.#motifs.advance(frames);
    this.#spawnMotifs(frames);
    this.#draw();
    this.#request = requestAnimationFrame(this.#tick);
  };

  /** Tied to time, not to tracking, so slow phones get as many motifs as fast ones. */
  #spawnMotifs(frames) {
    const tips = this.#drawn.hands.flatMap(({ landmarks }) => FINGERTIPS.map((index) => landmarks[index]));
    for (const tip of tips) {
      if (chance(SPAWN_CHANCE * frames)) this.#motifs.spawn(this.#project(tip));
    }
  }

  #draw() {
    const { hands, arms } = this.#drawn;
    this.#paintBackground();
    this.#motifs.draw(this.#ctx, this.#motifScale());
    if (arms) drawArms(this.#ctx, arms, this.#project);
    for (const hand of hands) drawHand(this.#ctx, hand, this.#project);
  }

  #motifScale() {
    const shortSide = Math.min(this.#view.width, this.#view.height);
    return Math.min(1, Math.max(0.6, shortSide / FULL_SIZE_WIDTH));
  }

  #paintBackground() {
    this.#ctx.fillStyle = rgba(BACKGROUND);
    this.#ctx.fillRect(0, 0, this.#view.width, this.#view.height);
  }

  #resize() {
    const { clientWidth: width, clientHeight: height } = this.#canvas;
    const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
    this.#view = { width, height };
    this.#project = createProjection(this.#tracked.frame, this.#view);
    this.#canvas.width = Math.round(width * ratio);
    this.#canvas.height = Math.round(height * ratio);
    this.#ctx.scale(ratio, ratio);
    this.#paintBackground();
  }
}
