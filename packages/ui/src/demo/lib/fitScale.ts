import type { Dimensions } from '../types.ts';

/**
 * How much to shrink something laid out at `size` to fit `fit`, never enlarging it past life size.
 * What's inside still lays out at the full `size`; only the picture of it shrinks.
 */
export function fitScale(size: Dimensions, fit: Dimensions): number {
  const scale = Math.min(fit.width / size.width, fit.height / size.height, 1);
  return Math.max(scale, 0);
}

/** `size` once shrunk to fit `fit`. */
export function fittedSize(size: Dimensions, fit: Dimensions): Dimensions {
  const scale = fitScale(size, fit);
  return { height: size.height * scale, width: size.width * scale };
}
