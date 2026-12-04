import type { DesktopLayout } from '../lib/demoLayouts.ts';
import type { DemoDevice, DemoDevices } from '../types.ts';
import { DeviceStageAllDevices } from './DeviceStageAllDevices.tsx';
import { DeviceStageCarousel } from './DeviceStageCarousel.tsx';
import type { CarouselDevices } from './DeviceStageCarousel.tsx';
import { DeviceStagePullDownScreen } from './DeviceStagePullDownScreen.tsx';

export interface DeviceStageProps {
  devices: DemoDevices;
  /** How to show them (`carousel` if not given). Without a projection screen, it's a carousel of the phones whatever this is. */
  layout?: DesktopLayout;
  className?: string;
}

/** The emcee's phone, then whichever of the participant's phone and the projection screen there are. */
function carouselOf(emcee: DemoDevice, ...others: Array<DemoDevice | undefined>): CarouselDevices {
  const [first, second] = others.filter((device) => device !== undefined);
  if (first && second) {
    return [emcee, first, second];
  }
  return first ? [emcee, first] : [emcee];
}

/**
 * The demo's devices, as `layout` shows them (see `DESKTOP_LAYOUTS`). Each layout is also here on
 * its own, for a page that wants one regardless: `DeviceStage.Carousel`, `.PullDownScreen` and `.AllDevices`.
 */
export function DeviceStage({ devices, layout = 'carousel', className }: DeviceStageProps) {
  const { emcee, participant, presentation } = devices;
  const phones = participant ? ([emcee, participant] as const) : ([emcee] as const);
  if (presentation && layout === 'pull-down-screen') {
    return <DeviceStagePullDownScreen className={className} phones={phones} presentation={presentation} />;
  }
  if (presentation && layout === 'all-devices') {
    return <DeviceStageAllDevices className={className} phones={phones} presentation={presentation} />;
  }
  return <DeviceStageCarousel className={className} devices={carouselOf(emcee, participant, presentation)} />;
}

DeviceStage.Carousel = DeviceStageCarousel;
DeviceStage.PullDownScreen = DeviceStagePullDownScreen;
DeviceStage.AllDevices = DeviceStageAllDevices;
