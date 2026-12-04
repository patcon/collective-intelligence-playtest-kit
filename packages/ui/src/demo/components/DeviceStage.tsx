import { ArrowsLeftRightIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import type { TransitionEvent } from 'react';
import { useElementSize } from '../hooks/useElementSize.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { cn } from '../lib/cn.ts';
import { PHONE_BEZEL, PHONE_VIEWPORT, phoneScale } from '../lib/phoneScale.ts';
import { Button } from '../shadcn/button.tsx';
import type { RouteSrc } from '../types.ts';
import { PhoneUrlBar } from './PhoneUrlBar.tsx';
import { RouteFrame } from './RouteFrame.tsx';

export interface StageDevice {
  label: string;
  src: RouteSrc;
  /** The bezel's colour classes, so each device reads as a different phone, such as `bg-neutral-900`. */
  frameClassName?: string;
  /** What the address bar shows and opens, if not `src`: for a stand-in page, such as a story's, the address it stands in for. */
  address?: string;
}

/** Where the phone is in a switch: off the side and back, as the next device. */
type Motion = 'still' | 'leaving' | 'returning';

/** Room left under the phone for the switch button, which hangs over its bottom edge. */
const BUTTON_ROOM = 24;

/** One page, or two or three to cycle through. */
export type StageDevices = readonly [StageDevice] | readonly [StageDevice, StageDevice] | readonly [StageDevice, StageDevice, StageDevice];

/**
 * A phone showing a page at a real phone's size (`PHONE_VIEWPORT`), shrunk to fit the space it's
 * given and centred in it. Given more than one page, a button under it slides the phone off the side
 * of the page and back as the next, round to the first again, so whatever holds the stage should clip
 * it at the page's edge. Every page stays loaded; the hidden ones are only invisible. An address bar
 * along the top opens the page showing in a new tab.
 */
export function DeviceStage({ devices, className }: { devices: StageDevices; className?: string }) {
  const [ref, available] = useElementSize();
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [showing, setShowing] = useState(0);
  const [motion, setMotion] = useState<Motion>('still');
  const cycles = devices.length > 1;
  const buttonRoom = cycles ? BUTTON_ROOM : 0;
  const scale = phoneScale({ height: available.height - buttonRoom, width: available.width });
  const width = PHONE_VIEWPORT.width + 2 * PHONE_BEZEL;
  const height = PHONE_VIEWPORT.height + 2 * PHONE_BEZEL;
  const current = devices[showing] ?? devices[0];
  const next = (showing + 1) % devices.length;

  /**
   * Ignored until the phone is back where it was: a press as it slid back would send it off again
   * mid-slide, and it could stay there. Not disabled, since a disabled button fades and shows the bezel through it.
   */
  const swap = () => {
    if (motion !== 'still') {
      return;
    }
    if (reduceMotion) {
      setShowing(next);
    } else {
      setMotion('leaving');
    }
  };
  /** Once the phone is off the side of the page, change what's on it and bring it back; once back, it's still. */
  const onTransitionEnd = (event: TransitionEvent) => {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (motion === 'leaving') {
      setShowing(next);
      setMotion('returning');
    } else {
      setMotion('still');
    }
  };

  return (
    <div className={cn('flex size-full min-h-0 items-center justify-center', className)} ref={ref}>
      <div className="relative" style={{ height: height * scale + buttonRoom, width: width * scale }}>
        <div
          className={cn('transition-[translate] duration-300 ease-in-out', motion === 'leaving' && 'translate-x-[calc(100%+4rem)]')}
          data-moving={motion === 'still' ? undefined : ''}
          onTransitionEnd={onTransitionEnd}
          style={{ height: height * scale, width: width * scale }}
        >
          <figure
            aria-label={`${current.label}'s phone`}
            className={cn('origin-top-left rounded-[3.5rem] bg-neutral-900 shadow-xl ring-1 ring-black/20', current.frameClassName)}
            style={{ height, padding: PHONE_BEZEL, transform: `scale(${scale})`, width }}
          >
            <div className="flex size-full flex-col overflow-hidden rounded-[2.75rem] bg-background">
              <PhoneUrlBar src={current.address ?? current.src} />
              <div className="relative min-h-0 flex-1">
                {devices.map((device, index) => (
                  <RouteFrame
                    className={cn('absolute inset-0', index !== showing && 'invisible')}
                    key={device.src}
                    src={device.src}
                    title={`${device.label} view`}
                  />
                ))}
              </div>
            </div>
          </figure>
        </div>
        {cycles && (
          <Button className="absolute bottom-0 left-1/2 -translate-x-1/2 shadow-md" onClick={swap} variant="secondary">
            <ArrowsLeftRightIcon />
            {`Switch to ${(devices[next] ?? devices[0]).label.toLowerCase()}`}
          </Button>
        )}
      </div>
    </div>
  );
}
