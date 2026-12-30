/**
 * Turns raw MediaPipe output into what the stage draws.
 *
 * Hand landmarks: 0 wrist, 1-4 thumb, 5-8 index, 9-12 middle, 13-16 ring,
 * 17-20 pinky. Pose landmarks used here: 11/12 shoulders, 13/14 elbows,
 * 15/16 wrists (left/right).
 */

const pickArm = (pose, [shoulder, elbow, wrist]) => ({
  shoulder: pose[shoulder],
  elbow: pose[elbow],
  wrist: pose[wrist]
});

const SIDES = ['left', 'right'];
const HAND_WRIST = 0;
const ARM_WRISTS = { left: 15, right: 16 };

/**
 * Picks one hand per side: the one closest to that arm's wrist.
 *
 * The hand model's own left/right label is often wrong on turned hands, and it
 * sometimes finds the same hand twice. The arms settle both.
 */
function matchHandsToArms(landmarks, pose, frame) {
  const distance = (hand, side) => {
    const [from, to] = [hand[HAND_WRIST], pose[ARM_WRISTS[side]]];
    return Math.hypot((from.x - to.x) * frame.width, (from.y - to.y) * frame.height);
  };
  const isOn = (side) => (hand) => SIDES.every((other) => distance(hand, side) <= distance(hand, other));
  const closest = (side) =>
    landmarks.filter(isOn(side)).sort((a, b) => distance(a, side) - distance(b, side))[0];

  return SIDES.map((side) => ({ side, landmarks: closest(side) })).filter((hand) => hand.landmarks);
}

function useModelLabels(landmarks, handedness) {
  const labels = handedness.map(([best]) => best.categoryName.toLowerCase());
  return SIDES.map((side) => ({ side, landmarks: landmarks[labels.indexOf(side)] })).filter((hand) => hand.landmarks);
}

export function parseResults({ landmarks, handedness, poseLandmarks, frame }) {
  const hands = poseLandmarks
    ? matchHandsToArms(landmarks, poseLandmarks, frame)
    : useModelLabels(landmarks, handedness);

  const arms = poseLandmarks
    ? { left: pickArm(poseLandmarks, [11, 13, 15]), right: pickArm(poseLandmarks, [12, 14, 16]) }
    : null;

  return { hands, arms, frame };
}
