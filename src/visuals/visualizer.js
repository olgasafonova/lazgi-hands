/**
 * Ikat motifs: how each one is put together, and how it is drawn.
 *
 * This is the look of the original site (commit 8eaf152). The code is tidied,
 * but makes the same choices in the same order and draws the same shapes.
 * Do not change how it looks.
 */

import { BRIGHT_GOLD, CREAM, IKAT_COLORS } from './palette.js';

const MAX_MOTIFS = 80;
const STRIPE = 3; // width in pixels
const BLUR_PASSES = 4;

// The four sides of a centre diamond, clockwise from the top. Each gives the
// place at share t of the side, from -1 to 1 across and down.
const DIAMOND_STEPS = 12;
const DIAMOND_WOBBLE = 1.5;
const DIAMOND_SIDES = [
  { first: 0, last: DIAMOND_STEPS, noise: 0, at: (t) => [t, t - 1] },
  { first: 1, last: DIAMOND_STEPS, noise: 20, at: (t) => [1 - t, t] },
  { first: 1, last: DIAMOND_STEPS, noise: 40, at: (t) => [-t, 1 - t] },
  { first: 1, last: DIAMOND_STEPS - 1, noise: 60, at: (t) => [t - 1, -t] }
];

const channel = (value) => Math.min(255, Math.max(0, value));

export class Visualizer {
  medallions = [];

  constructor({ container }) {
    new p5((p) => {
      this.p = p;
      p.setup = () => {
        p.createCanvas(p.windowWidth, p.windowHeight).parent(container);
        p.colorMode(p.RGB);
        p.noStroke();
        p.noLoop();
      };
    });
  }

  spawnMedallion(x, y) {
    const { p } = this;
    const { layers, wobbleSeed } = this.#pickLayers();
    const hasCenter = p.random() < 0.08;

    this.medallions.push({
      x: x + p.random(-10, 10),
      y: y + p.random(-10, 10),
      vx: p.random(-1, 1),
      vy: p.random(-0.5, 1),
      layers,
      center: hasCenter ? this.#pickCenter() : null,
      wobbleSeed,
      life: 1,
      decay: p.random(0.008, 0.02)
    });
    if (this.medallions.length > MAX_MOTIFS) this.medallions.shift();
  }

  drawIkatMedallion({ x, y, life, layers, center, wobbleSeed }) {
    const { p } = this;
    const alpha = life * 255;

    p.push();
    p.translate(x, y);
    for (const layer of layers) this.#drawLayer(layer, alpha, wobbleSeed + layer.wobbleOffset);
    if (center) this.#drawCenter(center, layers.at(-1), alpha, wobbleSeed + 50);
    p.pop();
  }

  /** Two to five layers, each in its own colour and smaller than the one before. */
  #pickLayers() {
    const { p } = this;
    const colors = this.#pickColors(Math.floor(p.random(2, 6)));
    const ratio = p.random(2, 3.5);
    const baseWidth = p.random(40, 80);
    const wobbleSeed = p.random(1000);

    const layers = [];
    let size = { width: baseWidth, height: baseWidth * ratio };
    for (const color of colors) {
      const scale = layers.length === 0 ? 1 : p.random(0.5, 0.7);
      size = { width: size.width * scale, height: size.height * scale };
      layers.push({
        ...size,
        color,
        blur: p.random() < 0.4 ? p.random(4, 10) : 0,
        wobble: p.random(2, 6),
        offsetX: p.random(-2, 2),
        offsetY: p.random(-2, 2),
        wobbleOffset: p.random(100)
      });
    }
    return { layers, wobbleSeed };
  }

  #pickColors(count) {
    const available = [...IKAT_COLORS];
    return Array.from({ length: count }, () => available.splice(Math.floor(this.p.random(available.length)), 1)[0]);
  }

  #pickCenter() {
    return { color: this.p.random() < 0.5 ? CREAM : BRIGHT_GOLD, blurred: this.p.random() < 0.3 };
  }

  #drawLayer(layer, alpha, seed) {
    const { p } = this;
    p.push();
    p.translate(layer.offsetX, layer.offsetY);
    if (layer.blur) this.#drawBlur(layer, alpha, seed);
    this.#drawStripes(layer, alpha, seed);
    p.pop();
  }

  /** Soft edge: larger, fainter copies below the layer itself. */
  #drawBlur(layer, alpha, seed) {
    for (let pass = BLUR_PASSES; pass >= 0; pass--) {
      const expand = pass * layer.blur * 0.5;
      const larger = { ...layer, width: layer.width + expand, height: layer.height + expand * 1.5 };
      this.#drawStripes(larger, alpha * (0.12 - pass * 0.025), seed);
    }
  }

  #drawStripes({ width, height, color, wobble }, alpha, seed) {
    const count = Math.ceil(width / STRIPE) + 2;
    for (let i = -count / 2; i <= count / 2; i++) {
      const x = i * STRIPE;
      const stripeHeight = height * Math.pow(1 - Math.abs(x) / (width / 2 + 1), 0.6);
      if (!(stripeHeight > 2)) continue; // also skips stripes outside the motif

      // Threads differ a little in colour, as in real ikat ("abrash").
      const brightness = i % 2 === 0 ? 0 : 15;
      const abrash = Math.sin(i * 1.7 + width * 0.1) * 12;
      const [r, g, b] = color.map((value) => channel(value + brightness + abrash));
      this.p.fill(r, g, b, alpha);
      this.#drawStripe(x, stripeHeight, wobble, seed + i * 0.5);
    }
  }

  /** One thin diamond with uneven, hand-drawn corners. */
  #drawStripe(x, height, wobble, seed) {
    const { p } = this;
    const [top, right, bottom, left] = [0, 10, 20, 30].map((corner) => this.#wobble(seed + corner, wobble));
    p.beginShape();
    p.vertex(x + top, -height / 2 + top * 0.3);
    p.vertex(x + STRIPE / 2 + right, right * 0.3);
    p.vertex(x + bottom, height / 2 + bottom * 0.3);
    p.vertex(x - STRIPE / 2 + left, left * 0.3);
    p.endShape(p.CLOSE);
  }

  #drawCenter({ color, blurred }, innermost, alpha, seed) {
    const width = innermost.width * 0.4;
    const height = innermost.height * 0.25;
    if (blurred) {
      for (let pass = 3; pass >= 0; pass--) {
        this.p.fill(...color, alpha * (0.15 - pass * 0.03));
        this.#drawDiamond(width + pass * 2, height + pass * 2, seed);
      }
    }
    this.p.fill(...color, alpha * 0.9);
    this.#drawDiamond(width, height, seed);
  }

  #drawDiamond(width, height, seed) {
    const { p } = this;
    p.beginShape();
    for (const { first, last, noise, at } of DIAMOND_SIDES) {
      for (let i = first; i <= last; i++) {
        const [across, down] = at(i / DIAMOND_STEPS);
        const wobble = this.#wobble(seed + noise + i * 0.3, DIAMOND_WOBBLE);
        p.vertex((across * width) / 2 + wobble, (down * height) / 2 + wobble * 0.5);
      }
    }
    p.endShape(p.CLOSE);
  }

  #wobble(seed, amount) {
    return this.p.noise(seed) * amount - amount / 2;
  }
}
