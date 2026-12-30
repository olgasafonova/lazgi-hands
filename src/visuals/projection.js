/**
 * Maps camera coordinates (0-1) to canvas pixels.
 *
 * Mirrored, so the canvas moves like a mirror. The camera frame is as wide as
 * the canvas and never stretched: on a tall phone screen both hands stay in
 * view and keep their shape, with room below for the motifs to fall.
 */
export function createProjection(frame, view) {
  const scale = view.width / frame.width;
  const width = frame.width * scale;
  const height = frame.height * scale;
  const left = (view.width - width) / 2;
  const top = (view.height - height) / 2;

  return ({ x, y }) => [left + (1 - x) * width, top + y * height];
}
