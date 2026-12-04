import type { Dimensions } from '../types.ts';
import { PHONE_SIZE } from './deviceSizes.ts';
import { phoneBox } from './phoneBox.ts';
import { projectorScreen } from './projectorBox.ts';
import { PHONE_OVERLAP } from './pullDownScreenLayout.ts';

/** Where a phone goes, from a phone fitted to the whole area (`phoneBox`) at its top left: moved, then shrunk. */
export interface Placement {
  x: number;
  y: number;
  scale: number;
}

/** Each phone's place in the `all-devices` layout, under the projection screen hanging at the top. */
export interface AllDevicesLayout {
  /** At the front of the room, by the screen: small, on the right, a little in front of its bottom edge. */
  byScreen: Placement;
  /** In the audience: bigger, nearer, at the bottom on the left. */
  inAudience: Placement;
  /** The only phone: in the bottom right corner, in front of the screen, as the `pull-down-screen` layout has it lowered. */
  alone: Placement;
}

/** The phone by the screen: how much of the area's height (and at most its width) it takes, and how far up the screen it reaches. */
const BY_SCREEN = { height: 0.42, overlap: 0.2, width: 0.4 };
/** The phone in the audience: how much of the area's height, and at most its width, it takes. */
const IN_AUDIENCE = { height: 0.6, width: 0.55 };

/** The scale that makes `base` `height` tall, or `maxWidth` wide if that's narrower. */
function scaleTo(base: Dimensions, height: number, maxWidth: number): number {
  return base.height > 0 && base.width > 0 ? Math.min(height / base.height, maxWidth / base.width) : 0;
}

/**
 * The part of `area` the layout takes, from its top: all of it, up to the height at which the phone in
 * the audience is as wide as it may be. Any taller would only push that phone down, away from the
 * screen, so a tall area keeps the room together at its top instead.
 */
export function allDevicesScene(area: Dimensions): Dimensions {
  const tallest = (area.width * IN_AUDIENCE.width * PHONE_SIZE.height) / (PHONE_SIZE.width * IN_AUDIENCE.height);
  return { height: Math.min(area.height, tallest), width: area.width };
}

/** Where the phones go in `area`, under a projection screen at its top (`DeviceProjector`, fitted to `area`). */
export function allDevicesLayout(area: Dimensions): AllDevicesLayout {
  const base = phoneBox(area);
  const screen = projectorScreen(area);

  const byScreenScale = scaleTo(base, area.height * BY_SCREEN.height, area.width * BY_SCREEN.width);
  const inAudienceScale = scaleTo(base, area.height * IN_AUDIENCE.height, area.width * IN_AUDIENCE.width);
  const aloneTop = screen.top + screen.height * (1 - PHONE_OVERLAP);
  const aloneScale = scaleTo(base, area.height - aloneTop, area.width);

  return {
    alone: { scale: aloneScale, x: area.width - base.width * aloneScale, y: aloneTop },
    byScreen: { scale: byScreenScale, x: area.width - base.width * byScreenScale, y: screen.top + screen.height * (1 - BY_SCREEN.overlap) },
    inAudience: { scale: inAudienceScale, x: 0, y: area.height - base.height * inAudienceScale },
  };
}
