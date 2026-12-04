/** The screen the room's shared page is shown on: a common projector's size, in CSS pixels. */
export const PROJECTOR_VIEWPORT = { height: 720, width: 1280 } as const;

/** The frame around the screen, in the same (unscaled) pixels. */
export const PROJECTOR_BEZEL = 16;

/** The stand under the screen, in the same pixels: a neck and a foot. */
export const PROJECTOR_STAND = { footWidth: 360, height: 64, neckWidth: 96 } as const;

/** The screen, bezel and stand together, unscaled. */
export const PROJECTOR_SIZE = {
  height: PROJECTOR_VIEWPORT.height + 2 * PROJECTOR_BEZEL + PROJECTOR_STAND.height,
  width: PROJECTOR_VIEWPORT.width + 2 * PROJECTOR_BEZEL,
} as const;

/**
 * How much to shrink the screen (bezel and stand included) to fit `available`, never enlarging it past
 * life size. The page inside still lays out at the full `PROJECTOR_VIEWPORT`; only the picture shrinks.
 */
export function projectorScale(available: { width: number; height: number }): number {
  const scale = Math.min(available.width / PROJECTOR_SIZE.width, available.height / PROJECTOR_SIZE.height, 1);
  return Math.max(scale, 0);
}
