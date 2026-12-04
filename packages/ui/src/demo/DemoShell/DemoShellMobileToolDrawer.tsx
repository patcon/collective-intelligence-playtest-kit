import { useCallback, useState } from 'react';
import { useDemoPanelRequests } from '../hooks/useDemoPanelRequests.ts';
import { useToolDrawer } from '../hooks/useToolDrawer.ts';
import type { DemoShellToolDrawerProps } from '../types.ts';
import { InfoDialog } from '../components/InfoDialog.tsx';
import { PageIframe } from '../components/PageIframe.tsx';
import { ToolDrawer } from '../components/ToolDrawer.tsx';

/**
 * The demo on a phone, second take: the emcee's page alone fills the screen (the participant's is
 * the emcee page's own preview, not the shell's). The shell adds nothing on top: the page shows the
 * demo's controls in its own header (`DemoControls`, as its frame is marked for them), whose gear
 * and `?` open the tools drawer and the info dialog here. The drawer covers the page, unless its
 * squeeze toggle is on: then the page stops above it, open or tucked away, its edge moving as the
 * drawer does.
 */
export function DemoShellMobileToolDrawer({ info, emcee, tools = [] }: DemoShellToolDrawerProps) {
  const drawer = useToolDrawer();
  const [infoOpen, setInfoOpen] = useState(false);
  const toggleInfo = useCallback(() => setInfoOpen((open) => !open), []);
  const frameRef = useDemoPanelRequests({ info: toggleInfo, tools: drawer.toggle });
  return (
    <div className="relative h-dvh bg-background text-foreground">
      {/* The page's bottom edge moves with the drawer's own timing, so what's centred in it glides rather than jumps. */}
      <div
        className="absolute inset-x-0 top-0 transition-[bottom] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ bottom: drawer.room }}
      >
        <PageIframe demoControls ref={frameRef} src={emcee} title="Emcee view" />
      </div>
      <ToolDrawer {...drawer.drawerProps} tools={tools} />
      <InfoDialog info={info} onOpenChange={setInfoOpen} open={infoOpen} />
    </div>
  );
}
