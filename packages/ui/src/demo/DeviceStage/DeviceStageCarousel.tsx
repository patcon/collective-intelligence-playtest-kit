import { ArrowsLeftRightIcon } from '@phosphor-icons/react';
import { useRef, useState } from 'react';
import type { TransitionEvent } from 'react';
import { useElementSize } from '../hooks/useElementSize.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { cn } from '../lib/cn.ts';
import { phoneBox } from '../lib/phoneBox.ts';
import { projectorBox } from '../lib/projectorBox.ts';
import { Button } from '../shadcn/button.tsx';
import type { DemoDevice, Dimensions } from '../types.ts';
import { DevicePhone } from '../Device/DevicePhone.tsx';
import { DeviceProjector } from '../Device/DeviceProjector.tsx';

export type { DemoDevice } from '../types.ts';

/** Where the device is in a switch: off the side and back, as the next one. */
type Motion = 'still' | 'leaving' | 'returning';

/** How far past the window's right edge a leaving device goes, so its shadow is gone too. */
const SLIDE_CLEARANCE = 48;

/**
 * How far right `element` must move to be wholly past the right edge of the window, in its own pixels:
 * fewer than the window's if something holding the stage shrinks it, as `DeviceStagePullDownScreen` does.
 */
function distanceOffScreen(element: HTMLElement | null): number {
  if (!element) {
    return 0;
  }
  const { left, width } = element.getBoundingClientRect();
  const scale = element.offsetWidth > 0 ? width / element.offsetWidth : 1;
  return (document.documentElement.clientWidth - left + SLIDE_CLEARANCE) / scale;
}

/** A device's size, shrunk to fit `fit`. */
function boxOf(device: DemoDevice, fit: Dimensions): Dimensions {
  return device.kind === 'projector' ? projectorBox(fit) : phoneBox(fit);
}

/** Room left under the device for the switch button, which hangs over its bottom edge. */
const BUTTON_ROOM = 24;

/** One page, or two or three to cycle through. */
export type CarouselDevices = readonly [DemoDevice] | readonly [DemoDevice, DemoDevice] | readonly [DemoDevice, DemoDevice, DemoDevice];

/**
 * A device showing a page, shrunk to fit the space it's given and centred in it: a phone at a real
 * phone's size (`DevicePhone`), or a projection screen (`DeviceProjector`). Given more than one, a
 * button under it slides the device right off the window and back as the next, round to the first
 * again, so whatever holds the stage should clip it at the page's edge. Every page stays loaded, each
 * in its own device; the hidden ones are only invisible. Each device's address opens its page in a new tab.
 */
export function DeviceStageCarousel({ devices, className }: { devices: CarouselDevices; className?: string }) {
  const [ref, available] = useElementSize();
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [showing, setShowing] = useState(0);
  const [motion, setMotion] = useState<Motion>('still');
  const slider = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const cycles = devices.length > 1;
  const buttonRoom = cycles ? BUTTON_ROOM : 0;
  const fit: Dimensions = { height: available.height - buttonRoom, width: available.width };
  const current = devices[showing] ?? devices[0];
  const box = boxOf(current, fit);
  // As tall as the tallest device, so the button under it stays put whichever is showing.
  const height = Math.max(...devices.map((device) => boxOf(device, fit).height));
  const next = (showing + 1) % devices.length;

  /**
   * Ignored until the device is back where it was: a press as it slid back would send it off again
   * mid-slide, and it could stay there. Not disabled, since a disabled button fades and shows the bezel through it.
   */
  const swap = () => {
    if (motion !== 'still') {
      return;
    }
    if (reduceMotion) {
      setShowing(next);
    } else {
      // Measured as it goes: wherever the stage sits, the device leaves the window altogether.
      setSlide(distanceOffScreen(slider.current));
      setMotion('leaving');
    }
  };
  /** Once the device is off the side of the page, change to the next and bring it back; once back, it's still. */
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
      <div className="relative" style={{ height: height + buttonRoom, width: box.width }}>
        <div
          className="relative transition-[translate] duration-300 ease-in-out"
          data-device-slide=""
          data-moving={motion === 'still' ? undefined : ''}
          onTransitionEnd={onTransitionEnd}
          ref={slider}
          style={{ height, translate: motion === 'leaving' ? `${slide}px` : undefined, width: box.width }}
        >
          {devices.map((device, index) => {
            const Frame = device.kind === 'projector' ? DeviceProjector : DevicePhone;
            // Each centred top to bottom in the tallest one's height.
            return (
              <div className="absolute left-0" key={device.src} style={{ top: (height - boxOf(device, fit).height) / 2 }}>
                <Frame device={device} hidden={index !== showing} fit={fit} />
              </div>
            );
          })}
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
