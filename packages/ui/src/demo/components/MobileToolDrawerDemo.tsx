import { useDemoPanelRequests } from '../hooks/useDemoPanelRequests.ts';
import type { ToolDrawerDemoShellProps } from '../types.ts';
import { InfoDialog } from './InfoDialog.tsx';
import { RouteFrame } from './RouteFrame.tsx';
import { TOOL_DRAWER_PEEK_HEIGHT, ToolDrawer } from './ToolDrawer.tsx';

/**
 * The demo on a phone, second take: the emcee's page alone fills the screen (the participant's is
 * the emcee page's own preview, not the shell's). The shell adds nothing on top: the page shows the
 * demo's controls in its own header (`DemoControls`, as its frame is marked for them), whose gear
 * and `?` open the tools drawer and the info dialog here. With the drawer tucked away, the page
 * stops above it, so nothing of the page is under the bar.
 */
export function MobileToolDrawerDemo({ info, emcee, tools = [] }: ToolDrawerDemoShellProps) {
  const [frameRef, panels, dispatch] = useDemoPanelRequests();
  return (
    <div className="relative h-dvh bg-background text-foreground">
      <div className="absolute inset-x-0 top-0" style={{ bottom: panels.tools === 'peek' ? TOOL_DRAWER_PEEK_HEIGHT : 0 }}>
        <RouteFrame demoControls ref={frameRef} src={emcee} title="Emcee view" />
      </div>
      <ToolDrawer
        onSnap={(state) => dispatch({ state, type: 'snapped' })}
        onStateChange={(state) => dispatch({ state, type: 'tools' })}
        state={panels.tools}
        tools={tools}
      />
      <InfoDialog info={info} onOpenChange={(open) => dispatch({ open, type: 'info' })} open={panels.info} />
    </div>
  );
}
