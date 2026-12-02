/** The phone the views are shown on: a common modern size, in CSS pixels. */
export const PHONE_VIEWPORT = { height: 844, width: 390 } as const;

/** The bezel around the screen, in the same (unscaled) pixels. */
export const PHONE_BEZEL = 12;

/**
 * How much to shrink the phone (bezel included) to fit `available`, never enlarging it past life
 * size. The views inside still lay out at the full `PHONE_VIEWPORT`; only the picture of them shrinks.
 */
export function phoneScale(available: { width: number; height: number }): number {
  const width = PHONE_VIEWPORT.width + 2 * PHONE_BEZEL;
  const height = PHONE_VIEWPORT.height + 2 * PHONE_BEZEL;
  const scale = Math.min(available.width / width, available.height / height, 1);
  return Math.max(scale, 0);
}
