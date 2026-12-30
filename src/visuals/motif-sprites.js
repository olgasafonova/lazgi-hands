/**
 * Pictures of ikat motifs, drawn by the original visualizer.
 *
 * Drawing a motif takes hundreds of shapes, too many to repeat for every
 * motif 60 times a second. But its shape never changes, only its place and how
 * faded it is. So the original draws it once, and again each time it has
 * faded by a tenth, because a faded motif shows its layers through each other.
 */

const WIDTH = 132; // the largest motif the visualizer makes, with its blur
const HEIGHT = 336;
const LEVELS = 10;

export class MotifSprites {
  #visualizer;
  #pictures = new Map(); // motif -> { canvas, level }
  #spare = [];

  /** Turns the visualizer's own canvas into a small, hidden drawing board. */
  constructor(visualizer) {
    this.#visualizer = visualizer;
    const { p } = visualizer;
    p.canvas.style.display = 'none';
    p.canvas.addEventListener('contextrestored', () => this.#renew());
  }

  resize(density) {
    this.#visualizer.p.pixelDensity(Math.ceil(density));
    this.#renew();
  }

  /** Sets up the drawing board again and has every motif drawn afresh. */
  #renew() {
    this.#visualizer.p.resizeCanvas(WIDTH, HEIGHT, true);
    for (const picture of this.#pictures.values()) picture.level = 0;
  }

  /** Draws the motif with its middle at x, y. */
  draw(ctx, motif, { x, y, life }, opacity) {
    const level = Math.ceil(life * LEVELS);
    const { canvas } = this.#pictureOf(motif, level);
    ctx.globalAlpha = (opacity * life * LEVELS) / level;
    ctx.drawImage(canvas, x - WIDTH / 2, y - HEIGHT / 2, WIDTH, HEIGHT);
  }

  drop(motif) {
    const picture = this.#pictures.get(motif);
    if (picture) this.#spare.push(picture.canvas);
    this.#pictures.delete(motif);
  }

  #pictureOf(motif, level) {
    let picture = this.#pictures.get(motif);
    if (!picture) {
      picture = { canvas: this.#spare.pop() ?? document.createElement('canvas'), level: 0 };
      this.#pictures.set(motif, picture);
    }
    if (picture.level !== level) {
      picture.level = level;
      this.#paint(picture.canvas, motif, level / LEVELS);
    }
    return picture;
  }

  #paint(canvas, motif, life) {
    const { p } = this.#visualizer;
    p.clear();
    this.#visualizer.drawIkatMedallion({ ...motif, x: WIDTH / 2, y: HEIGHT / 2, life });
    canvas.width = p.canvas.width; // also wipes it
    canvas.height = p.canvas.height;
    canvas.getContext('2d').drawImage(p.canvas, 0, 0);
  }
}
