import { cn } from '../lib/cn.ts';
import { PROJECTOR_BEZEL, PROJECTOR_SIZE, PROJECTOR_STAND, PROJECTOR_VIEWPORT } from '../lib/deviceSizes.ts';
import { fittedSize } from '../lib/fitScale.ts';
import type { StageDevice, StageRoom } from '../types.ts';
import { AddressLink } from './AddressLink.tsx';
import { RouteFrame } from './RouteFrame.tsx';
import { ScaledToFit } from './ScaledToFit.tsx';

/** Room under the screen for its address, which stays readable rather than shrinking with the picture. */
const CAPTION_ROOM = 32;
const FOOT_HEIGHT = 10;

/** The room left for the screen once its address has its own. */
function screenRoom(room: StageRoom): StageRoom {
  return { height: room.height - CAPTION_ROOM, width: room.width };
}

/** The screen's size once shrunk to fit `room`, its address under it included. */
export function projectorBox(room: StageRoom): StageRoom {
  const screen = fittedSize(PROJECTOR_SIZE, screenRoom(room));
  return { height: screen.height + CAPTION_ROOM, width: screen.width };
}

/**
 * A screen on a stand showing `device`'s page, as a projector or a TV would for a room: the page lays
 * out at `PROJECTOR_VIEWPORT` and the picture shrinks to fit `room`, from the top left of what holds
 * it. Its address, under it, opens the page in a new tab. `hidden` only makes it invisible: its page
 * stays loaded.
 */
export function ProjectorFrame({ device, room, hidden }: { device: StageDevice; room: StageRoom; hidden: boolean }) {
  return (
    <div className={cn('absolute top-0 left-0', hidden && 'invisible')} style={{ width: projectorBox(room).width }}>
      <ScaledToFit room={screenRoom(room)} size={PROJECTOR_SIZE}>
        <figure aria-label={`${device.label} on a projector`}>
          <div
            className="rounded-2xl bg-neutral-900 shadow-xl ring-1 ring-black/20"
            style={{ height: PROJECTOR_VIEWPORT.height + 2 * PROJECTOR_BEZEL, padding: PROJECTOR_BEZEL }}
          >
            <RouteFrame className="rounded-md" src={device.src} title={`${device.label} view`} />
          </div>
          <div className="mx-auto bg-neutral-700" style={{ height: PROJECTOR_STAND.height - FOOT_HEIGHT, width: PROJECTOR_STAND.neckWidth }} />
          <div className="mx-auto rounded-full bg-neutral-700" style={{ height: FOOT_HEIGHT, width: PROJECTOR_STAND.footWidth }} />
        </figure>
      </ScaledToFit>
      <AddressLink className="mx-auto mt-2 max-w-full text-xs" src={device.address ?? device.src} />
    </div>
  );
}
