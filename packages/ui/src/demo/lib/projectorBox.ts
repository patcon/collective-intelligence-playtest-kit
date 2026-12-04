import type { StageRoom } from '../types.ts';
import { PROJECTOR_BEZEL, PROJECTOR_SIZE, PROJECTOR_VIEWPORT } from './deviceSizes.ts';
import { fitScale, fittedSize } from './fitScale.ts';

/** Room under the projection screen for its address, which stays readable rather than shrinking with the picture. */
export const CAPTION_ROOM = 32;

/** The room left for the projection screen once its address has its own. */
export function screenRoom(room: StageRoom): StageRoom {
  return { height: room.height - CAPTION_ROOM, width: room.width };
}

/** The projection screen's size once shrunk to fit `room`, its stand and the address under it included. */
export function projectorBox(room: StageRoom): StageRoom {
  const screen = fittedSize(PROJECTOR_SIZE, screenRoom(room));
  return { height: screen.height + CAPTION_ROOM, width: screen.width };
}

/** How tall the screen itself is (its bezel included, not its stand) once shrunk to fit `room`. */
export function projectorScreenHeight(room: StageRoom): number {
  return (PROJECTOR_VIEWPORT.height + 2 * PROJECTOR_BEZEL) * fitScale(PROJECTOR_SIZE, screenRoom(room));
}
