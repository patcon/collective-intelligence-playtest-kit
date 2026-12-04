import { DeviceStage } from '../DeviceStage/DeviceStage.tsx';
import { demoDevices } from '../lib/demoDevices.ts';
import type { DemoShellDesktopProps } from '../types.ts';

/**
 * The demo on a wide screen: the title, description and any tools on the left, and on the right the
 * emcee's phone, a participant's, and a projection screen with the room's shared page
 * (`presentation`), each that there is, as `desktopLayout` shows them (see `DeviceStage`). The two
 * sides stay together, centred, the left side capped at a readable width: on a narrower screen they
 * share it rather than leave a gap between them, and on a wider one the tools sit side by side, as many as fit.
 */
export function DemoShellDesktop({ info, tools = [], desktopLayout = 'carousel', ...pages }: DemoShellDesktopProps) {
  // Up into the page's top padding (`p-6`), so the tab that lowers the screen hangs from the top of the window.
  const hangsFromTop = desktopLayout === 'pull-down-screen' && pages.presentation !== undefined;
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
      <DeviceStage className={hangsFromTop ? '-mt-6' : undefined} devices={demoDevices(pages)} layout={desktopLayout} />
    </div>
  );
}
