import type { StageRoom } from '../types.ts';
import { PHONE_SIZE } from './deviceSizes.ts';
import { fittedSize } from './fitScale.ts';

/** The phone's size once shrunk to fit `room`. */
export function phoneBox(room: StageRoom): StageRoom {
  return fittedSize(PHONE_SIZE, room);
}
