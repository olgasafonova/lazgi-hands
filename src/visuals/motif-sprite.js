/**
 * Draws one ikat motif onto its own small canvas.
 *
 * A motif is 2-5 nested layers of thin vertical stripes with wobbly
 * edges, like resist-dyed thread. That takes hundreds of polygons, so each
 * motif is drawn once and then stamped as an image on every frame.
 */

import { BRIGHT_GOLD, CREAM, IKAT_COLORS, lighten, rgba } from './palette.js';
import { between, chance, createWobble, sample } from './random.js';

const STRIPE_WIDTH = 3;
const PIXEL_SCALE = 1.5; // sharp enough for soft ikat edges, light on memory
const MARGIN = 30; // room for blur and wobble

function fillPolygon(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.fill();
}

/** One thread: a thin four-point sliver, tallest in the middle of the layer. */
function drawStripe(ctx, { index, height, fill, wobble }) {
  const x = index * STRIPE_WIDTH;
  const [top, right, bottom, left] = [0, 10, 20, 30].map((offset) => wobble(index * 0.5 + offset + 32));
  fillPolygon(ctx, [
    [x + top, -height / 2 + top * 0.3],
    [x + STRIPE_WIDTH / 2 + right, right * 0.3],
    [x + bottom, height / 2 + bottom * 0.3],
    [x - STRIPE_WIDTH / 2 + left, left * 0.3]
  ], fill);
}

function drawStripes(ctx, { width, height, color, wobble }, alpha) {
  const reach = Math.floor((width / 2 + STRIPE_WIDTH) / STRIPE_WIDTH);
  for (let index = -reach; index <= reach; index++) {
    const distance = Math.abs(index * STRIPE_WIDTH) / (width / 2 + 1);
    const stripeHeight = height * Math.max(0, 1 - distance) ** 0.6;
    if (stripeHeight <= 2) continue;

    const sheen = index % 2 === 0 ? 0 : 15;
    const abrash = Math.sin(index * 1.7 + width * 0.1) * 12; // uneven dye
    drawStripe(ctx, { index, height: stripeHeight, fill: rgba(lighten(color, sheen + abrash), alpha), wobble });
  }
}

function drawLayer(ctx, layer) {
  ctx.save();
  ctx.translate(between(-2, 2), between(-2, 2));
  if (layer.blur > 0) {
    for (let pass = 4; pass >= 0; pass--) {
      const spread = pass * layer.blur * 0.5;
      const soft = { ...layer, width: layer.width + spread, height: layer.height + spread * 1.5 };
      drawStripes(ctx, soft, 0.12 - pass * 0.025);
    }
  }
  drawStripes(ctx, layer, 1);
  ctx.restore();
}

function drawCenterDiamond(ctx, innermost) {
  const wobble = createWobble(1.5);
  const halfWidth = innermost.width * 0.2;
  const halfHeight = innermost.height * 0.125;
  const steps = 48;
  const points = Array.from({ length: steps }, (_, step) => {
    const turn = (step / steps) * 4;
    const across = 1 - Math.abs(((turn + 3) % 4) - 2); // -1..1, triangle wave
    const down = 1 - Math.abs((turn % 4) - 2);
    const offset = wobble(step * 0.3);
    return [-across * halfWidth + offset, down * halfHeight + offset * 0.5];
  });
  fillPolygon(ctx, points, rgba(chance(0.5) ? CREAM : BRIGHT_GOLD, 0.9));
}

function createLayers() {
  const colors = sample(IKAT_COLORS, Math.floor(between(2, 6)));
  let width = between(40, 80);
  let height = width * between(2, 3.5);

  return colors.map((color, depth) => {
    const shrink = depth === 0 ? 1 : between(0.5, 0.7);
    width *= shrink;
    height *= shrink;
    return {
      width,
      height,
      color,
      blur: chance(0.4) ? between(4, 10) : 0,
      wobble: createWobble(between(2, 6))
    };
  });
}

/** Returns { image, width, height } with the size in CSS pixels. */
export function createMotifSprite() {
  const layers = createLayers();
  const width = layers[0].width + MARGIN * 2;
  const height = layers[0].height + MARGIN * 2;

  const image = document.createElement('canvas');
  image.width = Math.ceil(width * PIXEL_SCALE);
  image.height = Math.ceil(height * PIXEL_SCALE);

  const ctx = image.getContext('2d');
  ctx.scale(PIXEL_SCALE, PIXEL_SCALE);
  ctx.translate(width / 2, height / 2);
  for (const layer of layers) drawLayer(ctx, layer);
  if (chance(0.08)) drawCenterDiamond(ctx, layers.at(-1));

  return { image, width, height };
}
