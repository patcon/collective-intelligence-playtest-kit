import { ArrowsLeftRightIcon } from '@phosphor-icons/react';
import { useRef, useState } from 'react';
import { useElementSize } from '../hooks/useElementSize.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { allDevicesLayout, allDevicesScene } from '../lib/allDevicesLayout.ts';
import type { Placement } from '../lib/allDevicesLayout.ts';
import { cn } from '../lib/cn.ts';
import { orbitSwap } from '../lib/orbitSwap.ts';
import { phoneBox } from '../lib/phoneBox.ts';
import { projectorBox } from '../lib/projectorBox.ts';
import { Button } from '../shadcn/button.tsx';
import type { DemoDevice } from '../types.ts';
import { DevicePhone } from '../Device/DevicePhone.tsx';
import { DeviceProjector } from '../Device/DeviceProjector.tsx';

/** The emcee's phone, and a participant's if there is one. */
export type AllDevicesPhones = readonly [DemoDevice] | readonly [DemoDevice, DemoDevice];

/** Each phone's place: the emcee's by the screen and the participant's in the audience, or the other way round. */
function placesOf(phones: AllDevicesPhones, swapped: boolean, layout: ReturnType<typeof allDevicesLayout>): Array<Placement> {
  if (phones.length === 1) {
    return [layout.alone];
  }
  return swapped ? [layout.inAudience, layout.byScreen] : [layout.byScreen, layout.inAudience];
}

/** A phone's place as a CSS transform. */
function transformOf(place: Placement): string {
  return `translate(${place.x}px, ${place.y}px) scale(${place.scale})`;
}

/** How long the phones take to circle round into each other's places. */
const SWAP_MS = 700;

/**
 * Every device at once, as in a room: the projection screen (`presentation`) at the front, hanging at the top;
 * the emcee's phone by it, small and a little in front of its bottom edge; and a participant's, bigger
 * and nearer, in the audience at the bottom left. A button swaps the two phones' places, circling
 * round one another as they go: the one heading into the audience passes in front, the other behind. With only the
 * emcee's phone, it stands in front of the screen's bottom right corner, as in a lowered `DeviceStagePullDownScreen`.
 */
export function DeviceStageAllDevices({ phones, presentation, className }: { phones: AllDevicesPhones; presentation: DemoDevice; className?: string }) {
  const [ref, measured] = useElementSize();
  // On a tall display, the room keeps together at the top rather than spreading to the bottom.
  const area = allDevicesScene(measured);
  const [swapped, setSwapped] = useState(false);
  const layout = allDevicesLayout(area);
  const places = placesOf(phones, swapped, layout);
  const box = projectorBox(area);
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const phoneElements = useRef(new Map<string, HTMLElement>());

  /** Swing each phone along its curve to the other's place; the transform it's left with is its new place's. */
  const switchPlaces = () => {
    const next = placesOf(phones, !swapped, layout);
    if (!reduceMotion) {
      const base = phoneBox(area);
      phones.forEach((device, index) => {
        const element = phoneElements.current.get(device.src);
        const from = places[index];
        const to = next[index];
        if (!element || !from || !to) {
          return;
        }
        for (const running of element.getAnimations()) {
          running.cancel();
        }
        const frames = orbitSwap(from, to, base, to === layout.inAudience).map((place) => ({ transform: transformOf(place) }));
        element.animate(frames, { duration: SWAP_MS, easing: 'ease-in-out' });
      });
    }
    setSwapped(!swapped);
  };

  return (
    <div className={cn('relative min-h-0', className)} ref={ref}>
      <div className="absolute inset-x-0 top-0" style={{ height: area.height }}>
        <div className="absolute top-0" style={{ left: (area.width - box.width) / 2 }}>
          <DeviceProjector device={presentation} hidden={false} fit={area} />
        </div>
        {/* Only once measured, so they first appear in place, rather than flying in from the top left. */}
        {area.height > 0 &&
          phones.map((device, index) => {
            const place = places[index] ?? layout.alone;
            return (
              // The audience's phone is the nearer, so it's in front, from the moment it heads there.
              <div
                className="absolute top-0 left-0 origin-top-left"
                key={device.src}
                ref={(element) => {
                  if (element) {
                    phoneElements.current.set(device.src, element);
                  }
                  return () => {
                    phoneElements.current.delete(device.src);
                  };
                }}
                style={{ transform: transformOf(place), zIndex: place === layout.inAudience ? 2 : 1 }}
              >
                <DevicePhone device={device} hidden={false} fit={area} />
              </div>
            );
          })}
        {phones.length > 1 && (
          <Button className="absolute right-0 bottom-0 z-10 shadow-md" onClick={switchPlaces} variant="secondary">
            <ArrowsLeftRightIcon />
            Switch places
          </Button>
        )}
      </div>
    </div>
  );
}
