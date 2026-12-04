import type { Dimensions } from '../types.ts';
import { projectorScreen } from './projectorBox.ts';

/** How far up the lowered screen the shrunk phone reaches, in front of it: a share of the screen's height. */
export const PHONE_OVERLAP = 0.15;

/**
 * How much to shrink the phones' stage (from `stageTop` down to the bottom of `area`) from its bottom
 * right corner, once the screen is lowered into it, hanging from `stageTop`: just enough that the
 * phone's top reaches `PHONE_OVERLAP` of the way up from the screen's bottom edge, standing in front of
 * it without hiding much of it.
 */
export function phoneScaleUnderScreen(area: Dimensions, stageTop = 0): number {
  const stageHeight = area.height - stageTop;
  if (stageHeight <= 0) {
    return 1;
  }
  const screen = projectorScreen({ height: stageHeight, width: area.width });
  const phoneTop = stageTop + screen.top + screen.height * (1 - PHONE_OVERLAP);
  return Math.min(Math.max((area.height - phoneTop) / stageHeight, 0), 1);
}
