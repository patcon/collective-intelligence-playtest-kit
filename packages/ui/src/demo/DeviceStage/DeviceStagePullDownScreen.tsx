import { ProjectorScreenIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useElementSize } from '../hooks/useElementSize.ts';
import { cn } from '../lib/cn.ts';
import { DEVICE_MOTION } from '../lib/deviceMotion.ts';
import { projectorBox } from '../lib/projectorBox.ts';
import { phoneScaleUnderScreen } from '../lib/pullDownScreenLayout.ts';
import { Button } from '../shadcn/button.tsx';
import type { DemoDevice } from '../types.ts';
import { DeviceStageCarousel } from './DeviceStageCarousel.tsx';
import type { CarouselDevices } from './DeviceStageCarousel.tsx';
import { DeviceProjector } from '../Device/DeviceProjector.tsx';

/** Room along the top for the tab that lowers the screen, so it sits on neither the phone nor the lowered screen's address bar. */
const TAB_ROOM = 32;

/**
 * The phones on a `DeviceStageCarousel`, and a projection screen (`presentation`) that a tab on the top edge lowers
 * into the stage from above, and raises again. Lowered, the screen hangs at the top, and the phones
 * shrink into the bottom right corner, in front of it. The screen's page stays loaded while it's up,
 * so it's live the moment it comes down. Whatever holds the stage should clip it at the page's edge,
 * as for a `DeviceStageCarousel`: this clips only above its top, so the phone's shadow still shows below it.
 * The tab hangs from the stage's top edge: for it to hang from the window's, start the stage there.
 */
export function DeviceStagePullDownScreen({ phones, presentation, className }: { phones: CarouselDevices; presentation: DemoDevice; className?: string }) {
  const [ref, area] = useElementSize();
  const [down, setDown] = useState(false);
  // The screen hangs below the tab.
  const screenArea = { height: area.height - TAB_ROOM, width: area.width };
  const box = projectorBox(screenArea);
  return (
    <div className={cn('relative min-h-0 [clip-path:inset(0_-100vw_-100vh_-100vw)]', className)} ref={ref}>
      {/* Above the stage's top edge (and its shadow with it) until lowered, out of reach of the keyboard and screen readers. */}
      <div
        className={cn('absolute', DEVICE_MOTION)}
        inert={!down}
        style={{
          height: box.height,
          left: (area.width - box.width) / 2,
          top: TAB_ROOM,
          transform: down ? undefined : `translateY(calc(-100% - ${TAB_ROOM}px - 2rem))`,
          width: box.width,
        }}
      >
        <DeviceProjector device={presentation} hidden={false} fit={screenArea} />
      </div>
      {/* In front of the screen, but letting clicks through to it but for the phone and its button. */}
      <div
        className={cn('pointer-events-none absolute inset-x-0 bottom-0 origin-bottom-right', DEVICE_MOTION)}
        style={{ top: TAB_ROOM, transform: down ? `scale(${phoneScaleUnderScreen(area, TAB_ROOM)})` : undefined }}
      >
        <DeviceStageCarousel className="justify-center *:pointer-events-auto" devices={phones} />
      </div>
      <Button
        aria-pressed={down}
        className="absolute top-0 left-1/2 -translate-x-1/2 rounded-t-none shadow-md"
        onClick={() => setDown(!down)}
        size="sm"
        variant="secondary"
      >
        <ProjectorScreenIcon />
        {down ? 'Raise the screen' : 'Lower the screen'}
      </Button>
    </div>
  );
}
