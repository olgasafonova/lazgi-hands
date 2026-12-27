/** Draws tracked hands and arms as glowing joints and lines. */

import { CRIMSON, GOLD, TURQUOISE, rgba } from './palette.js';

const SIDE_COLORS = { left: TURQUOISE, right: CRIMSON };

export const FINGERTIPS = [4, 8, 12, 16, 20];

const HAND_LINES = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [0, 9, 10, 11, 12],
  [0, 13, 14, 15, 16],
  [0, 17, 18, 19, 20],
  [5, 9, 13, 17]
];

function strokePath(ctx, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.stroke();
}

function fillDots(ctx, points, radius) {
  ctx.beginPath();
  for (const [x, y] of points) {
    ctx.moveTo(x + radius, y);
    ctx.arc(x, y, radius, 0, Math.PI * 2);
  }
  ctx.fill();
}

export function drawHand(ctx, { side, landmarks }, project) {
  const color = SIDE_COLORS[side];
  const points = landmarks.map(project);
  const tips = FINGERTIPS.map((index) => points[index]);

  ctx.fillStyle = rgba(color, 0.2);
  fillDots(ctx, points, 6);
  fillDots(ctx, tips, 12);
  ctx.fillStyle = rgba(color, 0.8);
  fillDots(ctx, points, 3);
  fillDots(ctx, tips, 6);

  ctx.strokeStyle = rgba(color, 0.6);
  ctx.lineWidth = 2;
  for (const line of HAND_LINES) strokePath(ctx, line.map((index) => points[index]));
}

function drawArm(ctx, joints, color) {
  const [shoulder, elbow] = joints;
  ctx.strokeStyle = rgba(color, 0.47);
  ctx.lineWidth = 3;
  strokePath(ctx, joints);
  ctx.fillStyle = rgba(color, 0.59);
  fillDots(ctx, [shoulder], 8);
  fillDots(ctx, [elbow], 6);
}

export function drawArms(ctx, { left, right }, project) {
  const toJoints = (arm) => [arm.shoulder, arm.elbow, arm.wrist].map(project);
  const leftJoints = toJoints(left);
  const rightJoints = toJoints(right);

  drawArm(ctx, leftJoints, TURQUOISE);
  drawArm(ctx, rightJoints, CRIMSON);
  ctx.strokeStyle = rgba(GOLD, 0.31);
  ctx.lineWidth = 2;
  strokePath(ctx, [leftJoints[0], rightJoints[0]]);
}
