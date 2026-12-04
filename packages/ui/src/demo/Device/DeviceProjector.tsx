import { cn } from '../lib/cn.ts';
import { PROJECTOR_BEZEL, PROJECTOR_SIZE, PROJECTOR_STAND, PROJECTOR_VIEWPORT } from '../lib/deviceSizes.ts';
import { ADDRESS_BAR, projectorBox, screenFit } from '../lib/projectorBox.ts';
import type { DemoDevice, Dimensions } from '../types.ts';
import { AddressLink } from '../components/AddressLink.tsx';
import { PageIframe } from '../components/PageIframe.tsx';
import { ScaledToFit } from '../components/ScaledToFit.tsx';

const FOOT_HEIGHT = 10;

/**
 * A screen on a stand showing `device`'s page, as a projector or a TV would for a room: the page lays
 * out at `PROJECTOR_VIEWPORT` and the picture shrinks to fit `fit`, from the top left of what holds
 * it. Its address, in a bar on its top edge as a browser's would be, opens the page in a new tab.
 * `hidden` only makes it invisible: its page stays loaded.
 */
export function DeviceProjector({ device, fit, hidden }: { device: DemoDevice; fit: Dimensions; hidden: boolean }) {
  return (
    <div className={cn('absolute top-0 left-0', hidden && 'invisible')} style={{ paddingTop: ADDRESS_BAR.above, width: projectorBox(fit).width }}>
      <ScaledToFit fit={screenFit(fit)} size={PROJECTOR_SIZE}>
        <figure aria-label={`${device.label} on a projector`}>
          <div
            className="rounded-2xl bg-neutral-900 shadow-xl ring-1 ring-black/20"
            style={{ height: PROJECTOR_VIEWPORT.height + 2 * PROJECTOR_BEZEL, padding: PROJECTOR_BEZEL }}
          >
            <PageIframe className="rounded-md" src={device.src} title={`${device.label} view`} />
          </div>
          <div className="mx-auto bg-neutral-700" style={{ height: PROJECTOR_STAND.height - FOOT_HEIGHT, width: PROJECTOR_STAND.neckWidth }} />
          <div className="mx-auto rounded-full bg-neutral-700" style={{ height: FOOT_HEIGHT, width: PROJECTOR_STAND.footWidth }} />
        </figure>
      </ScaledToFit>
      {/* Straddling the screen's top edge, and the same size (`h-7`: `ADDRESS_BAR.height`) however small the screen is, so it stays readable. */}
      <AddressLink
        className="absolute top-0 left-1/2 h-7 max-w-[80%] -translate-x-1/2 rounded-full bg-background px-3 text-xs shadow-md ring-1 ring-border"
        src={device.address ?? device.src}
      />
    </div>
  );
}
