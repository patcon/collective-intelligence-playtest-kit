import type { StageRoom } from '../types.ts';
import { PROJECTOR_BEZEL, PROJECTOR_SIZE, PROJECTOR_VIEWPORT } from './deviceSizes.ts';
import { fitScale, fittedSize } from './fitScale.ts';

/**
 * The projection screen's address bar, which stays readable rather than shrinking with the picture: its
 * height, and how much of it stands above the screen's top edge (half: the rest is over the screen).
 */
export const ADDRESS_BAR = { above: 14, height: 28 } as const;

/** The room left for the projection screen once its address bar has its own, above it. */
export function screenRoom(room: StageRoom): StageRoom {
  return { height: room.height - ADDRESS_BAR.above, width: room.width };
}

/** The projection screen's size once shrunk to fit `room`, its stand and the address bar over it included. */
export function projectorBox(room: StageRoom): StageRoom {
  const screen = fittedSize(PROJECTOR_SIZE, screenRoom(room));
  return { height: screen.height + ADDRESS_BAR.above, width: screen.width };
}

/** Where the screen itself is (its bezel included, not its stand), down from the top of `projectorBox(room)`. */
export interface ProjectorScreen {
  top: number;
  height: number;
}

export function projectorScreen(room: StageRoom): ProjectorScreen {
  return { height: (PROJECTOR_VIEWPORT.height + 2 * PROJECTOR_BEZEL) * fitScale(PROJECTOR_SIZE, screenRoom(room)), top: ADDRESS_BAR.above };
}
