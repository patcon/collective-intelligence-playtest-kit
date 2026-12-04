/** The phone the views are shown on: a common modern size, in CSS pixels. */
export const PHONE_VIEWPORT = { height: 844, width: 390 } as const;

/** The bezel around the phone's screen, in the same (unscaled) pixels. */
export const PHONE_BEZEL = 12;

/** The phone, bezel included, unscaled. */
export const PHONE_SIZE = {
  height: PHONE_VIEWPORT.height + 2 * PHONE_BEZEL,
  width: PHONE_VIEWPORT.width + 2 * PHONE_BEZEL,
} as const;

/** The screen the room's shared page is shown on: a common projector's size, in CSS pixels. */
export const PROJECTOR_VIEWPORT = { height: 720, width: 1280 } as const;

/** The frame around the projection screen, in the same (unscaled) pixels. */
export const PROJECTOR_BEZEL = 16;

/** The stand under the projection screen, in the same pixels: a neck and a foot. */
export const PROJECTOR_STAND = { footWidth: 360, height: 64, neckWidth: 96 } as const;

/** The projection screen, bezel and stand together, unscaled. */
export const PROJECTOR_SIZE = {
  height: PROJECTOR_VIEWPORT.height + 2 * PROJECTOR_BEZEL + PROJECTOR_STAND.height,
  width: PROJECTOR_VIEWPORT.width + 2 * PROJECTOR_BEZEL,
} as const;
