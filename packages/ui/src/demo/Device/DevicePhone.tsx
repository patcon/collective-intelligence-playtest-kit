import { cn } from '../lib/cn.ts';
import { PHONE_SIZE } from '../lib/deviceSizes.ts';
import type { DemoDevice, Dimensions } from '../types.ts';
import { PhoneBody } from './PhoneBody.tsx';
import { PageIframe } from '../components/PageIframe.tsx';
import { ScaledToFit } from '../components/ScaledToFit.tsx';

/**
 * A phone showing `device`'s page at a real phone's size (`PHONE_VIEWPORT`), shrunk to fit `fit`,
 * from the top left of what holds it. An address bar along the top opens the page in a new tab.
 * `hidden` only makes it invisible: its page stays loaded.
 */
export function DevicePhone({ device, fit, hidden }: { device: DemoDevice; fit: Dimensions; hidden: boolean }) {
  return (
    <div className={cn('absolute top-0 left-0', hidden && 'invisible')}>
      <ScaledToFit fit={fit} size={PHONE_SIZE}>
        <PhoneBody address={device.address ?? device.src} className={device.bezelClassName} label={`${device.label}'s phone`}>
          <PageIframe className="absolute inset-0" src={device.src} title={`${device.label} view`} />
        </PhoneBody>
      </ScaledToFit>
    </div>
  );
}
