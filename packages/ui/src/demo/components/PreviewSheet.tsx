import type { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';
import { XIcon } from '@phosphor-icons/react';
import { Button } from '../shadcn/button.tsx';
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from '../shadcn/drawer.tsx';
import type { RouteSrc } from '../types.ts';
import { RouteFrame } from './RouteFrame.tsx';

export interface PreviewSheetProps {
  /** The page to preview, such as `/participate`. */
  src: RouteSrc;
  /** The button that opens it, as Base UI's `render`: an element, or a function of the props to spread on one. */
  trigger: DrawerPrimitive.Trigger.Props['render'];
  label?: string;
}

/**
 * A button that slides another page in from the left, over the whole screen, to see it as someone
 * else would (an emcee previewing a participant's phone). The page loads as it opens and closes with
 * it, so it's in the room only while previewed; swipe left or press close to go back.
 */
export function PreviewSheet({ src, trigger, label = 'Participant preview' }: PreviewSheetProps) {
  return (
    <Drawer swipeDirection="left">
      <DrawerTrigger render={trigger} />
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:100%] data-[swipe-direction=left]:rounded-none data-[swipe-direction=left]:border-r-0">
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-muted px-2">
          <DrawerTitle className="px-2 text-xs text-muted-foreground">{label}</DrawerTitle>
          <DrawerClose render={<Button aria-label={`Close ${label.toLowerCase()}`} size="icon-sm" variant="ghost" />}>
            <XIcon />
          </DrawerClose>
        </div>
        <RouteFrame className="min-h-0 flex-1" src={src} title={label} />
      </DrawerContent>
    </Drawer>
  );
}
