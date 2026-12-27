/** Random helpers for the ikat shapes. */

export const between = (min, max) => min + Math.random() * (max - min);

export const chance = (probability) => Math.random() < probability;

export function sample(items, count) {
  const pool = [...items];
  return Array.from({ length: Math.min(count, pool.length) }, () =>
    pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  );
}

/**
 * Smooth random line: nearby positions give nearby offsets, like a
 * hand-drawn edge. Offsets stay within half of `amount` either way.
 */
export function createWobble(amount) {
  const knots = Array.from({ length: 64 }, Math.random);
  return (position) => {
    const index = Math.floor(position);
    const fraction = position - index;
    const from = knots[index & 63];
    const to = knots[(index + 1) & 63];
    const eased = fraction * fraction * (3 - 2 * fraction);
    return (from + (to - from) * eased - 0.5) * amount;
  };
}
