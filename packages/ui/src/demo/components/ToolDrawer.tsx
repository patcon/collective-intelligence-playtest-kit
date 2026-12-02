import { CaretDownIcon, CaretUpIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { useWindowHeight } from '../hooks/useWindowHeight.ts';
import { Button } from '../shadcn/button.tsx';
import { Drawer, DrawerContent, DrawerTitle } from '../shadcn/drawer.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../shadcn/tabs.tsx';
import type { DemoTool } from '../types.ts';

/** The height of the bar the drawer rests at, in pixels: what's under it should stop above this. */
export const TOOL_DRAWER_BAR_HEIGHT = 52;

/** The open panel's share of the window, up to a cap, under the bar. */
function panelHeight(windowHeight: number): number {
  return Math.round(Math.min(windowHeight * 0.5, 480));
}

/** It never closes: swiping below the bar, or pressing outside, leaves it resting at the bar. */
function stayOpen(): void {}

/**
 * A bottom sheet that's always there, resting as a thin bar (a handle, `actions`, and a chevron),
 * that drags or taps open to a panel of `tools`, in tabs along its bottom edge. Non-modal, so what's
 * behind it keeps working. After the drawer in dimensional-reduction-exploration's v6.0.
 */
export function ToolDrawer({ tools, actions }: { tools: ReadonlyArray<DemoTool>; actions?: ReactNode }) {
  const panel = panelHeight(useWindowHeight());
  const closed = `${TOOL_DRAWER_BAR_HEIGHT}px`;
  const open = `${TOOL_DRAWER_BAR_HEIGHT + panel}px`;
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState(tools[0]?.id);

  const bar = (
    <div className="flex shrink-0 flex-col items-center px-2 pt-1.5" style={{ height: TOOL_DRAWER_BAR_HEIGHT }}>
      <span aria-hidden className="h-1 w-12 shrink-0 rounded-full bg-muted" />
      <div className="flex w-full items-center gap-1 pt-1">
        <DrawerTitle className="flex-1 px-2 text-xs text-muted-foreground">Demo tools</DrawerTitle>
        {actions}
        <Button aria-expanded={expanded} aria-label={expanded ? 'Hide tools' : 'Show tools'} onClick={() => setExpanded(!expanded)} size="icon-sm" variant="ghost">
          {expanded ? <CaretDownIcon /> : <CaretUpIcon />}
        </Button>
      </div>
    </div>
  );

  return (
    <Drawer
      disablePointerDismissal
      modal={false}
      onOpenChange={stayOpen}
      onSnapPointChange={(point) => setExpanded(point === open)}
      open
      snapPoint={expanded ? open : closed}
      snapPoints={[closed, open]}
    >
      <DrawerContent header={bar} style={{ height: TOOL_DRAWER_BAR_HEIGHT + panel }}>
        <Tabs className="min-h-0 flex-1 gap-0 border-t border-border" inert={!expanded} onValueChange={setTab} value={tab}>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
            {tools.map((tool) => (
              <TabsContent key={tool.id} keepMounted value={tool.id}>
                {tool.content}
              </TabsContent>
            ))}
          </div>
          <TabsList className="h-auto w-full rounded-none border-t border-border px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
            {tools.map((tool) => (
              <TabsTrigger className="flex-col gap-0.5 py-1.5 text-[11px]" key={tool.id} value={tool.id}>
                {tool.icon}
                {tool.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </DrawerContent>
    </Drawer>
  );
}
