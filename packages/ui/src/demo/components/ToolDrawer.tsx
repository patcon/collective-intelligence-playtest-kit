import { ArrowsInLineVerticalIcon, CaretDownIcon, CaretUpIcon, XIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useWindowHeight } from '../hooks/useWindowHeight.ts';
import { cn } from '../lib/cn.ts';
import type { ToolsDrawerState } from '../lib/demoPanels.ts';
import { Button } from '../shadcn/button.tsx';
import { Drawer, DrawerContent, DrawerTitle } from '../shadcn/drawer.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../shadcn/tabs.tsx';
import type { DemoTool } from '../types.ts';

/** The drawer's top row (handle, title, buttons), and all that shows of it tucked away: what's under it should stop above this then. */
export const TOOL_DRAWER_PEEK_HEIGHT = 52;

/** The panel's share of the window, up to a cap, under the top row. */
function panelHeight(windowHeight: number): number {
  return Math.round(Math.min(windowHeight * 0.5, 480));
}

/** How much of the window the drawer covers in `state`, for making room for it (see `squeeze`). */
export function toolDrawerCover(state: ToolsDrawerState, windowHeight: number): number {
  if (state === 'hidden') {
    return 0;
  }
  return state === 'peek' ? TOOL_DRAWER_PEEK_HEIGHT : TOOL_DRAWER_PEEK_HEIGHT + panelHeight(windowHeight);
}

interface ToolDrawerProps {
  tools: ReadonlyArray<DemoTool>;
  state: ToolsDrawerState;
  onStateChange: (state: ToolsDrawerState) => void;
  /** The drawer settled at the peek or open, by a swipe, or by itself on closing (see `reduceDemoPanels`). */
  onSnap: (state: Exclude<ToolsDrawerState, 'hidden'>) => void;
  /** Whether the page behind makes room for the drawer rather than going under it; the header's toggle sets it. */
  squeeze: boolean;
  onSqueezeChange: (squeeze: boolean) => void;
}

/**
 * A bottom sheet of `tools`, in tabs along its bottom edge, or for just one, no tabs, and its name in
 * the title ("Demo tools: Simulator"). Hidden until opened (by a page's gear,
 * see `DemoControls`); swiped down or its chevron pressed, it tucks away as a bar along the bottom,
 * which taps or drags open again, and swiped down from there (or its X pressed) it hides. Non-modal,
 * and not closed by pressing outside, so the page above keeps working. Its tools stay mounted while
 * it's hidden. After the drawer in dimensional-reduction-exploration's v6.0.
 */
export function ToolDrawer({ tools, state, onStateChange, onSnap, squeeze, onSqueezeChange }: ToolDrawerProps) {
  const peek = `${TOOL_DRAWER_PEEK_HEIGHT}px`;
  const height = toolDrawerCover('open', useWindowHeight());
  const full = `${height}px`;
  const [tab, setTab] = useState(tools[0]?.id);
  const peeking = state === 'peek';
  const only = tools.length === 1 ? tools[0] : undefined;

  const header = (
    <div className="flex shrink-0 flex-col items-center px-2 pt-1.5" style={{ height: TOOL_DRAWER_PEEK_HEIGHT }}>
      <span aria-hidden className="h-1 w-12 shrink-0 rounded-full bg-muted" />
      <div className="flex w-full items-center gap-1 pt-1">
        {only ? (
          <DrawerTitle className="flex-1 px-2 text-xs text-muted-foreground">
            Demo tools: <span className="font-medium text-foreground">{only.label}</span>
          </DrawerTitle>
        ) : (
          <DrawerTitle className="flex-1 px-2 text-xs text-muted-foreground">Demo tools</DrawerTitle>
        )}
        <Button
          aria-label="Make room for the tools"
          aria-pressed={squeeze}
          className={cn(squeeze && 'bg-muted text-foreground')}
          onClick={() => onSqueezeChange(!squeeze)}
          size="icon-sm"
          title={squeeze ? 'The page makes room for the tools. Press to let them cover it.' : 'The tools cover the page. Press to have it make room.'}
          variant="ghost"
        >
          <ArrowsInLineVerticalIcon />
        </Button>
        <Button aria-label={peeking ? 'Show tools' : 'Tuck tools away'} onClick={() => onStateChange(peeking ? 'open' : 'peek')} size="icon-sm" variant="ghost">
          {peeking ? <CaretUpIcon /> : <CaretDownIcon />}
        </Button>
        <Button aria-label="Hide tools" onClick={() => onStateChange('hidden')} size="icon-sm" variant="ghost">
          <XIcon />
        </Button>
      </div>
    </div>
  );

  return (
    <Drawer
      disablePointerDismissal
      modal={false}
      onOpenChange={(open) => onStateChange(open ? 'open' : 'hidden')}
      onSnapPointChange={(point) => onSnap(point === peek ? 'peek' : 'open')}
      open={state !== 'hidden'}
      snapPoint={peeking ? peek : full}
      snapPoints={[peek, full]}
    >
      <DrawerContent header={header} keepMounted style={{ height }}>
        <Tabs className="min-h-0 flex-1 gap-0 border-t border-border" inert={peeking} onValueChange={setTab} value={tab}>
          <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain p-4', only && 'pb-[max(1rem,env(safe-area-inset-bottom))]')}>
            {tools.map((tool) => (
              <TabsContent key={tool.id} keepMounted value={tool.id}>
                {tool.content}
              </TabsContent>
            ))}
          </div>
          {!only && (
            <TabsList className="h-auto w-full rounded-none border-t border-border px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
              {tools.map((tool) => (
                <TabsTrigger className="flex-col gap-0.5 py-1.5 text-[11px]" key={tool.id} value={tool.id}>
                  {tool.icon}
                  {tool.label}
                </TabsTrigger>
              ))}
            </TabsList>
          )}
        </Tabs>
      </DrawerContent>
    </Drawer>
  );
}
