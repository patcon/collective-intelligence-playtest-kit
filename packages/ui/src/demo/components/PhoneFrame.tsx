import { cn } from '../lib/cn.ts';
import { PHONE_SIZE } from '../lib/deviceSizes.ts';
import { fittedSize } from '../lib/fitScale.ts';
import type { StageDevice, StageRoom } from '../types.ts';
import { PhoneBody } from './PhoneBody.tsx';
import { RouteFrame } from './RouteFrame.tsx';
import { ScaledToFit } from './ScaledToFit.tsx';

/** The phone's size once shrunk to fit `room`. */
export function phoneBox(room: StageRoom): StageRoom {
  return fittedSize(PHONE_SIZE, room);
}

/**
 * A phone showing `device`'s page at a real phone's size (`PHONE_VIEWPORT`), shrunk to fit `room`,
 * from the top left of what holds it. An address bar along the top opens the page in a new tab.
 * `hidden` only makes it invisible: its page stays loaded.
 */
export function PhoneFrame({ device, room, hidden }: { device: StageDevice; room: StageRoom; hidden: boolean }) {
  return (
    <div className={cn('absolute top-0 left-0', hidden && 'invisible')}>
      <ScaledToFit room={room} size={PHONE_SIZE}>
        <PhoneBody address={device.address ?? device.src} className={device.frameClassName} label={`${device.label}'s phone`}>
          <RouteFrame className="absolute inset-0" src={device.src} title={`${device.label} view`} />
        </PhoneBody>
      </ScaledToFit>
    </div>
  );
}
