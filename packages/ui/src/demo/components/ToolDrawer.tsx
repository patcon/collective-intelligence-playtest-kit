import { ArrowsInLineVerticalIcon, CaretDownIcon, CaretUpIcon, XIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useWindowHeight } from '../hooks/useWindowHeight.ts';
import { cn } from '../lib/cn.ts';
import { foldAway, pinToScreenBottom } from '../lib/followDrawer.ts';
import type { ToolsDrawerState } from '../lib/toolDrawerState.ts';
import { Button } from '../shadcn/button.tsx';
import { Drawer, DrawerContent, DrawerTitle } from '../shadcn/drawer.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../shadcn/tabs.tsx';
import type { DemoTool } from '../types.ts';

/** The drawer's top row: its handle, title and buttons. */
const HEADER_HEIGHT = 52;

/**
 * How much of the drawer shows tucked away: its top row and a little more, keeping it clear of the
 * bottom edge, where a swipe is the phone's own (Android's, to go home).
 */
export const TOOL_DRAWER_PEEK_HEIGHT = HEADER_HEIGHT + 24;

/** How tall the grey band under the top row is tucked away; it folds away as the drawer comes up past that. */
const BAND_HEIGHT = 24;

const foldBand = foldAway(BAND_HEIGHT, HEADER_HEIGHT);

/** The band's ref callback, made once: a new one each render would reattach. */
function bandRef(element: HTMLElement | null): () => void {
  const unpin = pinToScreenBottom(element);
  const unfold = foldBand(element);
  return () => {
    unpin?.();
    unfold?.();
  };
}

/** The panel's share of the window, up to a cap, under the top row. */
function panelHeight(windowHeight: number): number {
  return Math.round(Math.min(windowHeight * 0.5, 480));
}

/** How much of the window the drawer covers in `state`, for making room for it (see `squeeze`). */
export function toolDrawerCover(state: ToolsDrawerState, windowHeight: number): number {
  if (state === 'hidden') {
    return 0;
  }
  return state === 'peek' ? TOOL_DRAWER_PEEK_HEIGHT : HEADER_HEIGHT + panelHeight(windowHeight);
}

export interface ToolDrawerProps {
  tools: ReadonlyArray<DemoTool>;
  state: ToolsDrawerState;
  onStateChange: (state: ToolsDrawerState) => void;
  /** The drawer settled at the peek or open, by a swipe, or by itself on closing (see `reduceToolDrawer`). */
  onSnap: (state: Exclude<ToolsDrawerState, 'hidden'>) => void;
  /** Whether the page behind makes room for the drawer rather than going under it; the header's toggle sets it. */
  squeeze: boolean;
  onSqueezeChange: (squeeze: boolean) => void;
}

interface ToolDrawerHeaderProps extends Pick<ToolDrawerProps, 'onStateChange' | 'squeeze' | 'onSqueezeChange'> {
  /** The only tool's name, for the title; undefined when there are tabs. */
  label: string | undefined;
  peeking: boolean;
}

/** The drawer's top row: its handle, title, and buttons to make room, tuck away or open, and hide. */
function ToolDrawerHeader({ label, peeking, squeeze, onStateChange, onSqueezeChange }: ToolDrawerHeaderProps) {
  return (
    <div className="flex shrink-0 flex-col items-center px-2 pt-1.5" style={{ height: HEADER_HEIGHT }}>
      <span aria-hidden className="h-1 w-12 shrink-0 rounded-full bg-muted" />
      <div className="flex w-full items-center gap-1 pt-1">
        <DrawerTitle className="flex-1 px-2 text-xs text-muted-foreground">
          Demo tools{label && <>: <span className="font-medium text-foreground">{label}</span></>}
        </DrawerTitle>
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
}

/**
 * A bottom sheet of `tools`, in tabs along its bottom edge, or for just one, no tabs, and its name in
 * the title ("Demo tools: Simulator"). Tucked away, a grey band shows under its top row; as it comes up,
 * even while it's dragged, the tabs rise from behind that band and hold on it, over the tool's
 * content, which rises with the top row. Hidden until opened (by a page's gear,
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
    <ToolDrawerHeader label={only?.label} onSqueezeChange={onSqueezeChange} onStateChange={onStateChange} peeking={peeking} squeeze={squeeze} />
  );

  return (
    <Drawer
      disablePointerDismissal
      modal={false}
      onOpenChange={(open) => onStateChange(open ? 'open' : 'hidden')}
      onSnapPointChange={(point, details) => {
        if (point !== null) {
          onSnap(point === peek ? 'peek' : 'open');
        } else if (!peeking) {
          // A swipe that would throw it off the screen from open stops at the peek; only from there does one hide it.
          details.cancel();
          onSnap('peek');
        }
      }}
      open={state !== 'hidden'}
      snapPoint={peeking ? peek : full}
      snapPoints={[peek, full]}
    >
      <DrawerContent header={header} keepMounted style={{ height }}>
        {/*
          Folding out as the drawer comes up: the grey band at the bottom holds at the screen's bottom from the first; the
          tabs come up from behind it, riding under the top row until all of them shows, then hold on it; the content
          rises with the top row, under them; the band folds away over the first of the way up, so it's never under the tabs.
        */}
        <div className="min-h-0 flex-1 overflow-hidden border-t border-border" inert={peeking}>
          <Tabs className="h-full gap-0" onValueChange={setTab} value={tab}>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
              {tools.map((tool) => (
                <TabsContent key={tool.id} keepMounted value={tool.id}>
                  {tool.content}
                </TabsContent>
              ))}
            </div>
            {!only && (
              <TabsList
                className="relative z-10 h-auto w-full rounded-none border-t border-border px-2 py-1"
                ref={pinToScreenBottom}
              >
                {tools.map((tool) => (
                  <TabsTrigger className="flex-col gap-0.5 py-1.5 text-[11px]" key={tool.id} value={tool.id}>
                    {tool.icon}
                    {tool.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            )}
            <div
              aria-hidden
              className={cn('relative z-20 box-content shrink-0 bg-muted pb-[env(safe-area-inset-bottom)]', only && 'border-t border-border')}
              ref={bandRef}
              style={{ height: BAND_HEIGHT }}
            />
          </Tabs>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
