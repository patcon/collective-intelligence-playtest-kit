import { CaretDownIcon, CaretUpIcon } from '@phosphor-icons/react';
import { Button } from '../shadcn/button.tsx';
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from '../shadcn/drawer.tsx';
import type { RouteSrc } from '../types.ts';
import { RouteFrame } from './RouteFrame.tsx';

/** Fractions of the screen's height the drawer rests at: a peek, half, and the whole screen, where it opens. */
const SNAP_POINTS = [0.3, 0.6, 1];

/**
 * A bottom strip that opens `src` in a drawer, full height, which drags down to rest lower. The page
 * stays mounted while closed, so it's the same participant every time. Non-modal, so the screen
 * behind still works while the drawer rests low. Only the drawer's header drags: an iframe keeps its
 * own touches.
 */
export function ParticipateDrawer({ src, label = 'Participant' }: { src: RouteSrc; label?: string }) {
  return (
    <Drawer defaultSnapPoint={1} disablePointerDismissal modal={false} snapPoints={SNAP_POINTS}>
      <DrawerTrigger className="flex h-9 shrink-0 items-center justify-center gap-1.5 border-t border-border bg-background text-xs font-medium text-muted-foreground hover:text-foreground">
        <CaretUpIcon />
        {label}
      </DrawerTrigger>
      <DrawerContent
        className="shadow-[0_-8px_24px_rgb(0_0_0/0.12)] data-[swipe-axis=y]:[--drawer-content-max-height:100dvh]"
        header={
          <div className="relative flex h-7 shrink-0 cursor-grab touch-none items-center justify-center border-b border-border active:cursor-grabbing">
            <span aria-hidden className="h-1 w-24 rounded-full bg-muted" />
            <DrawerTitle className="sr-only">{label}</DrawerTitle>
            <DrawerClose
              render={<Button aria-label={`Close ${label.toLowerCase()} view`} className="absolute top-0 right-1" size="icon-sm" variant="ghost" />}
            >
              <CaretDownIcon />
            </DrawerClose>
          </div>
        }
        keepMounted
      >
        <RouteFrame className="min-h-0 flex-1" src={src} title={`${label} view`} />
      </DrawerContent>
    </Drawer>
  );
}
