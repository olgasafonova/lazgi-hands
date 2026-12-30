/**
 * Moves the drawn hands and arms towards the latest tracked position.
 *
 * Phones track fewer frames than they draw. Gliding between tracked positions
 * keeps the hands moving smoothly instead of jumping.
 */

const GLIDE = 0.35; // share of the distance covered per 60th of a second

export function follow(drawn, tracked, frames) {
  const share = 1 - (1 - GLIDE) ** frames;
  const move = (from, to) => ({ x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share });

  const moveHand = ({ side, landmarks }) => {
    const from = drawn.hands.find((hand) => hand.side === side)?.landmarks ?? landmarks;
    return { side, landmarks: landmarks.map((point, index) => move(from[index], point)) };
  };
  const moveArm = (side) => {
    const to = tracked.arms[side];
    const from = drawn.arms?.[side] ?? to;
    return { shoulder: move(from.shoulder, to.shoulder), elbow: move(from.elbow, to.elbow), wrist: move(from.wrist, to.wrist) };
  };

  return {
    hands: tracked.hands.map(moveHand),
    arms: tracked.arms && { left: moveArm('left'), right: moveArm('right') },
    frame: tracked.frame
  };
}
