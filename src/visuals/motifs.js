/** Ikat motifs that fall from the fingertips and fade. */

import { between } from './random.js';

const MAX_ALIVE = 80;
const MAX_SPRITES = 48;
const GRAVITY = 0.02;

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

  spawn([x, y]) {
    this.#alive.push({
      sprite: this.#nextSprite(),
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
      ctx.globalAlpha = life;
      ctx.drawImage(sprite.image, x - width / 2, y - height / 2, width, height);
    }
    ctx.globalAlpha = 1;
  }

  clear() {
    this.#alive = [];
  }

  /** Builds new designs until the set is full, then reuses them. */
  #nextSprite() {
    if (this.#sprites.length < MAX_SPRITES) {
      const sprite = this.#createSprite();
      this.#sprites.push(sprite);
      return sprite;
    }
    return this.#sprites[Math.floor(Math.random() * MAX_SPRITES)];
  }
}
