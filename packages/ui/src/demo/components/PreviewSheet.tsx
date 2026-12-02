import type { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';
import { EyeClosedIcon, EyeIcon, XIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { Button } from '../shadcn/button.tsx';
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from '../shadcn/drawer.tsx';

export interface PreviewSheetProps {
  /** What to preview, such as a participant's view: rendered in the sheet itself, not a page in a frame. */
  children: ReactNode;
  /** The button that opens it, as Base UI's `render`: an element, or a function of the props to spread on one. */
  trigger: DrawerPrimitive.Trigger.Props['render'];
  /** Whether the previewer takes part, visible to the room, or only looks on, lurking. `children` should follow it. */
  seen: boolean;
  onSeenChange: (seen: boolean) => void;
  label?: string;
}

/** The header's eye, outlined to read as a button: whether the previewer is visible to the room or lurking, pressed to switch. */
function SeenToggle({ seen, onSeenChange }: { seen: boolean; onSeenChange: (seen: boolean) => void }) {
  return (
    <Button
      aria-pressed={seen}
      onClick={() => onSeenChange(!seen)}
      size="sm"
      title={seen ? 'Visible: you take part, as a participant. Press to lurk, only looking on.' : 'Lurking: you only look on. Press to be visible, taking part as a participant.'}
      variant="outline"
    >
      {seen ? <EyeIcon /> : <EyeClosedIcon />}
      {/* Both words in one cell, one hidden, so the button keeps the longer's width and the eye stays put. */}
      <span className="grid text-left">
        <span className={cn('col-start-1 row-start-1', !seen && 'invisible')}>Visible</span>
        <span className={cn('col-start-1 row-start-1', seen && 'invisible')}>Lurking</span>
      </span>
    </Button>
  );
}

/**
 * A button that slides another view in from the left, over the whole screen, to see it as someone
 * else would (an emcee previewing a participant's phone); swipe left or press close to go back. An
 * eye in the header switches between only looking on (lurking) and taking part (visible), which the
 * caller passes on to `children`. Lurking, the view mounts as the sheet opens and goes as it closes;
 * visible, it stays mounted once closed, so the previewer stays in the room.
 */
export function PreviewSheet({ children, trigger, seen, onSeenChange, label = 'Participant preview' }: PreviewSheetProps) {
  return (
    <Drawer swipeDirection="left">
      <DrawerTrigger render={trigger} />
      <DrawerContent
        className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:100%] data-[swipe-direction=left]:rounded-none data-[swipe-direction=left]:border-r-0"
        keepMounted={seen}
      >
        <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border bg-muted px-2">
          <DrawerTitle className="flex-1 px-2 text-xs text-muted-foreground">{label}</DrawerTitle>
          <SeenToggle onSeenChange={onSeenChange} seen={seen} />
          <DrawerClose render={<Button aria-label={`Close ${label.toLowerCase()}`} size="icon-sm" variant="ghost" />}>
            <XIcon />
          </DrawerClose>
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </DrawerContent>
    </Drawer>
  );
}
