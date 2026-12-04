import type { StageRoom } from '../types.ts';

/**
 * How much to shrink something laid out at `size` to fit `room`, never enlarging it past life size.
 * What's inside still lays out at the full `size`; only the picture of it shrinks.
 */
export function fitScale(size: StageRoom, room: StageRoom): number {
  const scale = Math.min(room.width / size.width, room.height / size.height, 1);
  return Math.max(scale, 0);
}

/** `size` once shrunk to fit `room`. */
export function fittedSize(size: StageRoom, room: StageRoom): StageRoom {
  const scale = fitScale(size, room);
  return { height: size.height * scale, width: size.width * scale };
}
