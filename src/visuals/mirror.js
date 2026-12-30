/**
 * Flips tracked positions left to right, so the figure moves the same way as
 * the mirrored camera window: step right, and both go right.
 */

const flip = ({ x, y }) => ({ x: 1 - x, y });
const flipArm = ({ shoulder, elbow, wrist }) => ({ shoulder: flip(shoulder), elbow: flip(elbow), wrist: flip(wrist) });

export function mirror({ hands, arms }) {
  return {
    hands: hands.map(({ side, landmarks }) => ({ side, landmarks: landmarks.map(flip) })),
    arms: arms && { left: flipArm(arms.left), right: flipArm(arms.right) }
  };
}
