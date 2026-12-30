/**
 * The ikat behind the dancer: the original look, moving smoothly.
 *
 * The original draws a new picture every 90 ms, over a slightly faded copy of
 * the one before. Its look depends on that tempo: drawn more often, the ikat
 * got thin; drawn at that tempo, it moved in jerks. So here several pictures
 * take turns. Each one steps at the original tempo, but at its own moment, and
 * the screen always shows the newest.
 */

import { motifAt } from './motif-path.js';
import { MotifSprites } from './motif-sprites.js';
import { BACKGROUND, rgba } from './palette.js';

const STEP = 90; // milliseconds, measured on the original
const FADE = 20 / 255; // per step, as in the original
const SPAWN_CHANCE = 0.25; // per fingertip per step, as in the original
const FINGERTIPS = [4, 8, 12, 16, 20];

const PICTURES = 5;
const MIN_GAP = 15; // milliseconds between pictures: every frame at 60 Hz, every other at 120
const APPEAR = 100; // milliseconds in which a new motif comes up, instead of popping in

export class Ikat {
  #canvas;
  #ctx;
  #visualizer;
  #sprites;
  #born = new Map(); // motif -> time
  #pictures;
  #turn = 0;
  #lastDrawn = 0;
  #density = 1;

  constructor(canvas, visualizer) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext('2d', { alpha: false });
    this.#visualizer = visualizer;
    this.#sprites = new MotifSprites(visualizer);
    this.#pictures = Array.from({ length: PICTURES }, () => {
      const picture = document.createElement('canvas');
      return { canvas: picture, ctx: picture.getContext('2d', { alpha: false }), drawn: 0 };
    });
  }

  resize(width, height, density) {
    this.#density = density;
    this.#sprites.resize(density);
    for (const canvas of [this.#canvas, ...this.#pictures.map((picture) => picture.canvas)]) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
    }
    this.#wipe();
  }

  /** Empties the canvas and forgets all motifs. */
  reset(time) {
    this.#visualizer.medallions = [];
    for (const motif of this.#born.keys()) this.#forget(motif);
    for (const picture of this.#pictures) picture.drawn = time;
    this.#lastDrawn = time;
    this.#wipe();
  }

  draw(time, hands) {
    const gap = time - this.#lastDrawn;
    if (gap < MIN_GAP) return;
    this.#lastDrawn = time;
    this.#spawn(hands, Math.min(gap / STEP, 1), time);

    const picture = this.#pictures[this.#turn];
    this.#turn = (this.#turn + 1) % PICTURES;
    this.#fade(picture.ctx, (time - picture.drawn) / STEP);
    this.#drawMotifs(picture.ctx, time);
    picture.drawn = time;
    this.#ctx.drawImage(picture.canvas, 0, 0);
  }

  #spawn(hands, steps, time) {
    const { clientWidth: width, clientHeight: height } = this.#canvas;
    for (const { landmarks } of hands) {
      for (const { x, y } of FINGERTIPS.map((tip) => landmarks[tip])) {
        if (Math.random() >= SPAWN_CHANCE * steps) continue;
        this.#visualizer.spawnMedallion(x * width, y * height);
        this.#born.set(this.#visualizer.medallions.at(-1), time);
      }
    }
  }

  #drawMotifs(ctx, time) {
    ctx.save();
    // Set every time: a graphics restart in the browser forgets it.
    ctx.setTransform(this.#density, 0, 0, this.#density, 0, 0);
    for (const motif of this.#visualizer.medallions) {
      const age = time - this.#born.get(motif);
      const place = motifAt(motif, age / STEP);
      if (place.life > 0) this.#sprites.draw(ctx, motif, place, Math.min((age + MIN_GAP) / APPEAR, 1));
      else this.#forget(motif);
    }
    ctx.restore();
    this.#visualizer.medallions = this.#visualizer.medallions.filter((motif) => this.#born.has(motif));
    this.#forgetPushedOut();
  }

  /** The visualizer keeps at most 80 motifs and drops the oldest. */
  #forgetPushedOut() {
    if (this.#born.size === this.#visualizer.medallions.length) return;
    const kept = new Set(this.#visualizer.medallions);
    for (const motif of this.#born.keys()) if (!kept.has(motif)) this.#forget(motif);
  }

  #forget(motif) {
    this.#born.delete(motif);
    this.#sprites.drop(motif);
  }

  /**
   * Fades towards the background. The last few shades are too small to fade
   * that way and stayed on screen as grey smudges, so take off one shade (of
   * 255) as well, but never go darker than the background.
   */
  #fade(ctx, steps) {
    this.#fill(ctx, 'source-over', rgba(BACKGROUND, 1 - (1 - FADE) ** steps));
    this.#fill(ctx, 'difference', rgba([1, 1, 1]));
    this.#fill(ctx, 'lighten', rgba(BACKGROUND));
    ctx.globalCompositeOperation = 'source-over';
  }

  #wipe() {
    for (const { ctx } of [...this.#pictures, { ctx: this.#ctx }]) this.#fill(ctx, 'source-over', rgba(BACKGROUND));
  }

  #fill(ctx, operation, color) {
    ctx.globalCompositeOperation = operation;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, this.#canvas.width, this.#canvas.height);
  }
}
