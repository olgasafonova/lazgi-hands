/**
 * Turns raw MediaPipe Holistic output into what the stage draws.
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

export function parseResults({ leftHandLandmarks, rightHandLandmarks, poseLandmarks, image }) {
  const hands = [
    { side: 'left', landmarks: leftHandLandmarks },
    { side: 'right', landmarks: rightHandLandmarks }
  ].filter((hand) => hand.landmarks);

  const arms = poseLandmarks
    ? { left: pickArm(poseLandmarks, [11, 13, 15]), right: pickArm(poseLandmarks, [12, 14, 16]) }
    : null;

  return { hands, arms, frame: { width: image.width, height: image.height } };
}
