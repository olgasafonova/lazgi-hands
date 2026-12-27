/** Colours from Uzbek ikat textiles (Atlas/Adras), as [r, g, b]. */

export const TURQUOISE = [0, 131, 143];
export const CRIMSON = [183, 28, 28];
export const GOLD = [255, 193, 7];
export const CREAM = [245, 240, 230];
export const BRIGHT_GOLD = [255, 215, 0];
export const BACKGROUND = [10, 10, 10];

export const IKAT_COLORS = [
  TURQUOISE,
  CRIMSON,
  GOLD,
  [106, 27, 154], // purple
  [26, 35, 126], // indigo
  [233, 30, 99], // magenta
  [46, 125, 50], // green
  [27, 94, 32], // dark green
  [0, 150, 136], // teal green
  [33, 150, 243], // blue
  [13, 71, 161], // dark blue
  [3, 169, 244], // light blue
  [20, 20, 20], // black
  [250, 250, 250] // white
];

export const rgba = ([r, g, b], alpha = 1) => `rgba(${r}, ${g}, ${b}, ${alpha})`;

export const lighten = (color, amount) =>
  color.map((channel) => Math.round(Math.min(255, Math.max(0, channel + amount))));
