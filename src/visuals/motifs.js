/** Ikat motifs that fall from the fingertips and fade. */

import { between } from './random.js';

const MAX_ALIVE = 80;
const MAX_SPRITES = 48;
const GRAVITY = 0.02;

/** Motifs stay solid like cloth for most of their life, then fade quickly. */
const opacity = (life) => life / (life + 0.08 * (1 - life));

export class Motifs {
  #alive = [];
  #sprites = [];
  #createSprite;

  constructor(createSprite) {
    this.#createSprite = createSprite;
  }

  get count() {
    return this.#alive.length;
  }

  /** Builds one design per call until the set is full, so no picture waits for many. */
  prepare() {
    if (this.#sprites.length < MAX_SPRITES) this.#sprites.push(this.#createSprite());
  }

  spawn([x, y]) {
    if (this.#sprites.length === 0) this.prepare();
    this.#alive.push({
      sprite: this.#sprites[Math.floor(Math.random() * this.#sprites.length)],
      x: x + between(-10, 10),
      y: y + between(-10, 10),
      vx: between(-1, 1),
      vy: between(-0.5, 1),
      life: 1,
      decay: between(0.008, 0.02)
    });
    if (this.#alive.length > MAX_ALIVE) this.#alive.shift();
  }

  /** `frames` is elapsed time in 60ths of a second. */
  advance(frames) {
    for (const motif of this.#alive) {
      motif.x += motif.vx * frames;
      motif.y += motif.vy * frames;
      motif.vy += GRAVITY * frames;
      motif.life -= motif.decay * frames;
    }
    this.#alive = this.#alive.filter((motif) => motif.life > 0);
  }

  draw(ctx, scale) {
    for (const { sprite, x, y, life } of this.#alive) {
      const width = sprite.width * scale;
      const height = sprite.height * scale;
      ctx.globalAlpha = opacity(life);
      ctx.drawImage(sprite.image, x - width / 2, y - height / 2, width, height);
    }
    ctx.globalAlpha = 1;
  }

  clear() {
    this.#alive = [];
  }
}
