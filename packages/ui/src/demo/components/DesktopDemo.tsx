import type { DemoShellProps } from '../types.ts';
import { DeviceStage } from './DeviceStage.tsx';
import type { StageDevice, StageDevices } from './DeviceStage.tsx';

/** Without `participate`, the phone shows only the emcee's page, with no switch. */
export type DesktopDemoProps = Omit<DemoShellProps, 'participate'> & { participate?: DemoShellProps['participate'] };

/** The emcee's phone, then whichever of the participant's phone and the projection screen there are. */
function stageDevices(emcee: StageDevice, ...others: Array<StageDevice | null>): StageDevices {
  const [first, second] = others.filter((device) => device !== null);
  if (first && second) {
    return [emcee, first, second];
  }
  return first ? [emcee, first] : [emcee];
}

/**
 * The demo on a wide screen: the title, description and any tools on the left, and on the right a
 * device cycling through the emcee's phone, a participant's, and a projection screen with the room's
 * shared page (`present`), each that there is. The two sides stay together, centred,
 * the left side capped at a readable width: on a narrower screen they share it rather than leave a gap
 * between them, and on a wider one the tools sit side by side, as many as fit.
 */
export function DesktopDemo({ info, emcee, participate, present, tools = [], addresses = {} }: DesktopDemoProps) {
  const emceeDevice: StageDevice = { address: addresses.emcee, frameClassName: 'bg-[#5c1f1f]', label: 'Emcee', src: emcee };
  const participantDevice: StageDevice | null = participate ? { address: addresses.participate, frameClassName: 'bg-neutral-900', label: 'Participant', src: participate } : null;
  const presentationDevice: StageDevice | null = present ? { address: addresses.present, kind: 'projector', label: 'Presentation', src: present } : null;
  return (
    <div className="grid h-dvh grid-cols-[minmax(0,56rem)_minmax(0,28rem)] justify-center gap-8 overflow-hidden bg-background p-6 text-foreground">
      {/* Room inside its scrolling edge (padded, and pulled out by as much), so what reaches past it isn't cut off: the header's home icon, focus rings. */}
      <div className="-m-2 flex min-h-0 flex-col gap-6 overflow-y-auto p-2">
        {info}
        {tools.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] items-start gap-4">
            {tools.map((tool) => (
              <section aria-label={tool.label} className="flex flex-col gap-3 rounded-xl border border-border p-4" key={tool.id}>
                <h2 className="text-sm font-medium">{tool.label}</h2>
                {tool.content}
              </section>
            ))}
          </div>
        )}
      </div>
      <DeviceStage
        className="justify-center"
        devices={stageDevices(emceeDevice, participantDevice, presentationDevice)}
      />
    </div>
  );
}
