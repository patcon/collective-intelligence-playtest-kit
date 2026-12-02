import { useState } from 'react';
import { useDemoPanelRequests } from '../hooks/useDemoPanelRequests.ts';
import { useWindowHeight } from '../hooks/useWindowHeight.ts';
import type { ToolDrawerDemoShellProps } from '../types.ts';
import { InfoDialog } from './InfoDialog.tsx';
import { RouteFrame } from './RouteFrame.tsx';
import { ToolDrawer, toolDrawerCover } from './ToolDrawer.tsx';

/**
 * The demo on a phone, second take: the emcee's page alone fills the screen (the participant's is
 * the emcee page's own preview, not the shell's). The shell adds nothing on top: the page shows the
 * demo's controls in its own header (`DemoControls`, as its frame is marked for them), whose gear
 * and `?` open the tools drawer and the info dialog here. The drawer covers the page, unless its
 * squeeze toggle is on: then the page stops above it, open or tucked away, its edge moving as the
 * drawer does.
 */
export function MobileToolDrawerDemo({ info, emcee, tools = [] }: ToolDrawerDemoShellProps) {
  const [frameRef, panels, dispatch] = useDemoPanelRequests();
  const [squeeze, setSqueeze] = useState(false);
  const cover = toolDrawerCover(panels.tools, useWindowHeight());
  return (
    <div className="relative h-dvh bg-background text-foreground">
      {/* The page's bottom edge moves with the drawer's own timing, so what's centred in it glides rather than jumps. */}
      <div
        className="absolute inset-x-0 top-0 transition-[bottom] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ bottom: squeeze ? cover : 0 }}
      >
        <RouteFrame demoControls ref={frameRef} src={emcee} title="Emcee view" />
      </div>
      <ToolDrawer
        onSnap={(state) => dispatch({ state, type: 'snapped' })}
        onSqueezeChange={setSqueeze}
        onStateChange={(state) => dispatch({ state, type: 'tools' })}
        squeeze={squeeze}
        state={panels.tools}
        tools={tools}
      />
      <InfoDialog info={info} onOpenChange={(open) => dispatch({ open, type: 'info' })} open={panels.info} />
    </div>
  );
}
