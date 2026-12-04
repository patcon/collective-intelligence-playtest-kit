import type { Dimensions } from '../types.ts';
import { PHONE_SIZE } from './deviceSizes.ts';
import { fittedSize } from './fitScale.ts';

/** The phone's size once shrunk to fit `fit`. */
export function phoneBox(fit: Dimensions): Dimensions {
  return fittedSize(PHONE_SIZE, fit);
}
