/**
 * Moves the drawn hands and arms towards the latest tracked position.
 *
 * Every tracked position is a little shaky, and smoothing that costs time. So
 * the drawing smooths a dancer who is nearly still, where shaking shows, and
 * catches up almost at once with one who moves, where lagging shows.
 */

const STEADY = 0.25; // share of the distance covered per 60th of a second when still
const FAST = 0.7; // the same when moving
const FAR = 0.04; // distance, as a share of the picture, that adds a full share

const WRIST = 0; // first landmark of a hand

const distance = (from, to) => Math.hypot(to.x - from.x, to.y - from.y);

/** Moves a group of points together, so a hand keeps its shape. */
function moveGroup(from, to, frames) {
  const names = Object.keys(to);
  const farthest = Math.max(...names.map((name) => distance(from[name], to[name])));
  const share = 1 - (1 - Math.min(FAST, STEADY + farthest / FAR)) ** frames;
  const move = (start, end) => ({ x: start.x + (end.x - start.x) * share, y: start.y + (end.y - start.y) * share });
  return Object.fromEntries(names.map((name) => [name, move(from[name], to[name])]));
}

/**
 * Ends the arm exactly at the hand. Hands and arms come from two models that
 * each guess the wrist a little differently; the hand model is more precise.
 */
function joinToHand(arm, hand) {
  return hand ? { ...arm, wrist: hand.landmarks[WRIST] } : arm;
}

export function follow(drawn, tracked, frames) {
  const moveHand = ({ side, landmarks }) => {
    const from = drawn.hands.find((hand) => hand.side === side)?.landmarks ?? landmarks;
    return { side, landmarks: Object.values(moveGroup(from, landmarks, frames)) };
  };
  const hands = tracked.hands.map(moveHand);
  const moveArm = (side) => {
    const arm = moveGroup(drawn.arms?.[side] ?? tracked.arms[side], tracked.arms[side], frames);
    return joinToHand(arm, hands.find((hand) => hand.side === side));
  };

  return {
    hands,
    arms: tracked.arms && { left: moveArm('left'), right: moveArm('right') }
  };
}
