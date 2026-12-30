/**
 * Where an ikat motif is, and how faded, some steps after it appeared.
 *
 * The original site moved motifs step by step, 11 times a second. This gives
 * the same places at whole steps, and those in between.
 */

const GRAVITY = 0.02;

export function motifAt({ x, y, vx, vy, life, decay }, steps) {
  return {
    x: x + vx * steps,
    y: y + vy * steps + (GRAVITY * steps * (steps - 1)) / 2,
    life: life - decay * steps
  };
}
