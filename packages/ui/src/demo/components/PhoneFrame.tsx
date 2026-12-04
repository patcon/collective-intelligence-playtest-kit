import { cn } from '../lib/cn.ts';
import { PHONE_BEZEL, PHONE_VIEWPORT, phoneScale } from '../lib/phoneScale.ts';
import type { StageDevice, StageRoom } from '../types.ts';
import { PhoneUrlBar } from './PhoneUrlBar.tsx';
import { RouteFrame } from './RouteFrame.tsx';

const WIDTH = PHONE_VIEWPORT.width + 2 * PHONE_BEZEL;
const HEIGHT = PHONE_VIEWPORT.height + 2 * PHONE_BEZEL;

/** The phone's size once shrunk to fit `room`. */
export function phoneBox(room: StageRoom): StageRoom {
  const scale = phoneScale(room);
  return { height: HEIGHT * scale, width: WIDTH * scale };
}

/**
 * A phone showing `device`'s page at a real phone's size (`PHONE_VIEWPORT`), shrunk to fit `room`,
 * from the top left of what holds it. An address bar along the top opens the page in a new tab.
 * `hidden` only makes it invisible: its page stays loaded.
 */
export function PhoneFrame({ device, room, hidden }: { device: StageDevice; room: StageRoom; hidden: boolean }) {
  return (
    <figure
      aria-label={`${device.label}'s phone`}
      className={cn('absolute top-0 left-0 origin-top-left rounded-[3.5rem] bg-neutral-900 shadow-xl ring-1 ring-black/20', device.frameClassName, hidden && 'invisible')}
      style={{ height: HEIGHT, padding: PHONE_BEZEL, transform: `scale(${phoneScale(room)})`, width: WIDTH }}
    >
      <div className="flex size-full flex-col overflow-hidden rounded-[2.75rem] bg-background">
        <PhoneUrlBar src={device.address ?? device.src} />
        <div className="relative min-h-0 flex-1">
          <RouteFrame className="absolute inset-0" src={device.src} title={`${device.label} view`} />
        </div>
      </div>
    </figure>
  );
}
