/**
 * Maps camera coordinates (0-1) to canvas pixels.
 *
 * Mirrored, so the canvas moves like a mirror. The camera frame covers the
 * canvas without stretching, so hands keep their shape on tall phone screens.
 */
export function createProjection(frame, view) {
  const scale = Math.max(view.width / frame.width, view.height / frame.height);
  const width = frame.width * scale;
  const height = frame.height * scale;
  const left = (view.width - width) / 2;
  const top = (view.height - height) / 2;

  return ({ x, y }) => [left + (1 - x) * width, top + y * height];
}
