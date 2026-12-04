import { ArrowsLeftRightIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useElementSize } from '../hooks/useElementSize.ts';
import { allDevicesLayout } from '../lib/allDevicesLayout.ts';
import type { Placement } from '../lib/allDevicesLayout.ts';
import { cn } from '../lib/cn.ts';
import { DEVICE_MOTION } from '../lib/deviceMotion.ts';
import { projectorBox } from '../lib/projectorBox.ts';
import { Button } from '../shadcn/button.tsx';
import type { StageDevice } from '../types.ts';
import { PhoneFrame } from './PhoneFrame.tsx';
import { ProjectorFrame } from './ProjectorFrame.tsx';

/** The emcee's phone, and a participant's if there is one. */
export type AllDevicesPhones = readonly [StageDevice] | readonly [StageDevice, StageDevice];

/** Each phone's place: the emcee's by the screen and the participant's in the audience, or the other way round. */
function placesOf(phones: AllDevicesPhones, swapped: boolean, layout: ReturnType<typeof allDevicesLayout>): Array<Placement> {
  if (phones.length === 1) {
    return [layout.alone];
  }
  return swapped ? [layout.inAudience, layout.byScreen] : [layout.byScreen, layout.inAudience];
}

/**
 * Every device at once, as in a room: the projection screen (`screen`) at the front, hanging at the top;
 * the emcee's phone by it, small and a little in front of its bottom edge; and a participant's, bigger
 * and nearer, in the audience at the bottom left. A button swaps the two phones' places. With only the
 * emcee's phone, it stands in front of the screen's bottom right corner, as in a lowered `PullDownStage`.
 */
export function AllDevicesStage({ phones, screen }: { phones: AllDevicesPhones; screen: StageDevice }) {
  const [ref, area] = useElementSize();
  const [swapped, setSwapped] = useState(false);
  const layout = allDevicesLayout(area);
  const places = placesOf(phones, swapped, layout);
  const box = projectorBox(area);
  return (
    <div className="relative min-h-0" ref={ref}>
      <div className="absolute top-0" style={{ left: (area.width - box.width) / 2 }}>
        <ProjectorFrame device={screen} hidden={false} room={area} />
      </div>
      {/* Only once measured, so they first appear in place, rather than flying in from the top left. */}
      {area.height > 0 &&
        phones.map((device, index) => {
          const place = places[index] ?? layout.alone;
          return (
            // The audience's phone is the nearer, so it's in front.
            <div
              className={cn('absolute top-0 left-0 origin-top-left', DEVICE_MOTION)}
              key={device.src}
              style={{ transform: `translate(${place.x}px, ${place.y}px) scale(${place.scale})`, zIndex: place === layout.inAudience ? 2 : 1 }}
            >
              <PhoneFrame device={device} hidden={false} room={area} />
            </div>
          );
        })}
      {phones.length > 1 && (
        <Button className="absolute right-0 bottom-0 z-10 shadow-md" onClick={() => setSwapped(!swapped)} variant="secondary">
          <ArrowsLeftRightIcon />
          Switch places
        </Button>
      )}
    </div>
  );
}
