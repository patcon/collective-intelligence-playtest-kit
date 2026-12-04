import { ArrowSquareOutIcon } from '@phosphor-icons/react';
import { cn } from '../lib/cn.ts';
import { PROJECTOR_BEZEL, PROJECTOR_SIZE, PROJECTOR_STAND, PROJECTOR_VIEWPORT, projectorScale } from '../lib/projectorScale.ts';
import type { RouteSrc, StageDevice, StageRoom } from '../types.ts';
import { RouteFrame } from './RouteFrame.tsx';

/** Room under the screen for its address, which stays readable rather than shrinking with the picture. */
const CAPTION_ROOM = 32;
const FOOT_HEIGHT = 10;

function screenScale(room: StageRoom): number {
  return projectorScale({ height: room.height - CAPTION_ROOM, width: room.width });
}

/** The screen's size once shrunk to fit `room`, its address under it included. */
export function projectorBox(room: StageRoom): StageRoom {
  const scale = screenScale(room);
  return { height: PROJECTOR_SIZE.height * scale + CAPTION_ROOM, width: PROJECTOR_SIZE.width * scale };
}

/** The page's address without its scheme, opening it in a new tab. */
function AddressCaption({ src }: { src: RouteSrc }) {
  const url = new URL(src, window.location.href).href;
  return (
    <a
      className="mx-auto mt-2 flex max-w-full items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
      href={url}
      rel="noreferrer"
      target="_blank"
      title="Open in a new tab"
    >
      <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
      <ArrowSquareOutIcon aria-hidden className="size-3.5 shrink-0" />
    </a>
  );
}

/**
 * A screen on a stand showing `device`'s page, as a projector or a TV would for a room: the page lays
 * out at `PROJECTOR_VIEWPORT` and the picture shrinks to fit `room`, from the top left of what holds
 * it. Its address, under it, opens the page in a new tab. `hidden` only makes it invisible: its page
 * stays loaded.
 */
export function ProjectorFrame({ device, room, hidden }: { device: StageDevice; room: StageRoom; hidden: boolean }) {
  const scale = screenScale(room);
  return (
    <div className={cn('absolute top-0 left-0', hidden && 'invisible')} style={{ width: PROJECTOR_SIZE.width * scale }}>
      <div style={{ height: PROJECTOR_SIZE.height * scale }}>
        <figure aria-label={`${device.label} on a projector`} className="origin-top-left" style={{ ...PROJECTOR_SIZE, transform: `scale(${scale})` }}>
          <div
            className="rounded-2xl bg-neutral-900 shadow-xl ring-1 ring-black/20"
            style={{ height: PROJECTOR_VIEWPORT.height + 2 * PROJECTOR_BEZEL, padding: PROJECTOR_BEZEL }}
          >
            <RouteFrame className="rounded-md" src={device.src} title={`${device.label} view`} />
          </div>
          <div className="mx-auto bg-neutral-700" style={{ height: PROJECTOR_STAND.height - FOOT_HEIGHT, width: PROJECTOR_STAND.neckWidth }} />
          <div className="mx-auto rounded-full bg-neutral-700" style={{ height: FOOT_HEIGHT, width: PROJECTOR_STAND.footWidth }} />
        </figure>
      </div>
      <AddressCaption src={device.address ?? device.src} />
    </div>
  );
}
