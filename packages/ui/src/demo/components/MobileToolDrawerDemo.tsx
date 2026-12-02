import type { DemoShellProps } from '../types.ts';
import { ColorModeButton } from './ColorModeButton.tsx';
import { InfoDialog } from './InfoDialog.tsx';
import { RouteFrame } from './RouteFrame.tsx';
import { TOOL_DRAWER_BAR_HEIGHT, ToolDrawer } from './ToolDrawer.tsx';

/**
 * The demo on a phone, second take: the emcee's page alone fills the screen (the participant's is
 * the emcee page's own preview, not the shell's), with the tools in a drawer resting at the bottom.
 * `participate` isn't shown here; the desktop layout still uses it.
 */
export function MobileToolDrawerDemo({ info, emcee, tools = [] }: DemoShellProps) {
  return (
    <div className="relative h-dvh bg-background text-foreground">
      <div className="absolute inset-x-0 top-0" style={{ bottom: TOOL_DRAWER_BAR_HEIGHT }}>
        <RouteFrame src={emcee} title="Emcee view" />
      </div>
      <ToolDrawer
        actions={
          <>
            <ColorModeButton />
            <InfoDialog info={info} />
          </>
        }
        tools={tools}
      />
    </div>
  );
}
