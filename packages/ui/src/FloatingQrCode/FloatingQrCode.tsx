import { Button } from '@cloudflare/kumo';
import { SquareIcon, XIcon } from '@phosphor-icons/react';
import type { KeyboardEvent } from 'react';
import { useElementSize } from '../demo/hooks/useElementSize.ts';
import { cn } from '../demo/lib/cn.ts';
import { QR_CODE_BUTTON_CORNER, QrCodeButton } from '../QrCodeButton/QrCodeButton.tsx';
import { usePointerDrag } from './hooks/usePointerDrag.ts';
import { useSessionState } from './hooks/useSessionState.ts';
import { INITIAL_FLOATING_QR_STATE, parseFloatingQrState } from './lib/floatingQrState.ts';
import type { FloatingQrState } from './lib/floatingQrState.ts';
import { qrKeyAction } from './lib/qrKeys.ts';
import { qrPath } from './lib/qrPath.ts';
import { boxOf, moved, resized } from './lib/qrPlacement.ts';
import type { Area } from './lib/qrPlacement.ts';

export interface FloatingQrCodeProps {
  /** Where the code takes whoever scans it, such as the page participants join from. */
  url: string;
  /** Where the page keeps the code's state for the session; one per page that has one. */
  storageKey: string;
}

/** Shown on hover or focus only, so the code is all there is the rest of the time. */
const ON_DEMAND = 'opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100';

/** Modules of blank margin around the code on its background tile, inside the tile's edge. */
const QUIET_ZONE = 2;

/** Room above the code for its buttons, which sit outside it so as not to cover it; below it, if it's nearer the top than this. */
const TOOLBAR_ROOM = 40;

/** The code, opened: moved by dragging it or with the arrow keys, resized from its corner or with `+` and `-`. */
function PlacedQrCode({ url, area, state, onChange }: { url: string; area: Area; state: FloatingQrState; onChange: (state: FloatingQrState) => void }) {
  const { d, size } = qrPath(url, 0);
  const box = boxOf(state.placement, area);
  // The quiet zone the code needs is the page itself, unless it's on its tile: there, it's the tile's
  // padding, as wide as that many modules. So the code's edge is the box's edge without one, its
  // buttons stay as close to it however big it gets, and the code eases in and out as the tile comes and goes.
  const padding = state.background ? (box.size * QUIET_ZONE) / (size + 2 * QUIET_ZONE) : 0;
  const place = (placement: FloatingQrState['placement']) => onChange({ ...state, placement });
  const move = usePointerDrag({ drag: (from, dx, dy) => place(moved(from, dx, dy, area)), start: () => state.placement });
  const resize = usePointerDrag({ drag: (from, dx, dy) => place(resized(from, Math.max(dx, dy), area)), start: () => state.placement });
  const onKeyDown = (event: KeyboardEvent) => {
    const action = event.target === event.currentTarget ? qrKeyAction(event.key, event.shiftKey) : null;
    if (!action) {
      return;
    }
    event.preventDefault();
    if (action === 'hide') {
      onChange({ ...state, open: false });
    } else if ('move' in action) {
      place(moved(state.placement, ...action.move, area));
    } else {
      place(resized(state.placement, action.resize, area));
    }
  };

  return (
    <div
      aria-label={`QR code for ${url}. Drag or use the arrow keys to move it, + and - to resize it.`}
      className="group pointer-events-auto absolute rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-kumo-line"
      onKeyDown={onKeyDown}
      role="group"
      style={{ height: box.size, left: box.left, top: box.top, width: box.size }}
      tabIndex={0}
    >
      <div
        className={cn(
          'size-full cursor-move touch-none rounded-xl text-kumo-default ring-1 transition-[padding,background-color,box-shadow] duration-300 ease-out motion-reduce:transition-none',
          state.background ? 'bg-kumo-base shadow-lg ring-kumo-line' : 'bg-transparent shadow-none ring-transparent',
        )}
        style={{ padding }}
        {...move}
      >
        <svg aria-label={`QR code for ${url}`} className="size-full" role="img" shapeRendering="crispEdges" viewBox={`0 0 ${size} ${size}`}>
          <path d={d} fill="currentColor" />
        </svg>
      </div>
      <div className={cn('absolute right-0 flex gap-1 rounded-lg bg-kumo-base/80', box.top < TOOLBAR_ROOM ? 'top-full mt-1' : 'bottom-full mb-1', ON_DEMAND)}>
        <Button
          aria-label="Background"
          aria-pressed={state.background}
          icon={SquareIcon}
          onClick={() => onChange({ ...state, background: !state.background })}
          shape="square"
          size="sm"
          variant="ghost"
        />
        <Button aria-label="Close QR code" icon={XIcon} onClick={() => onChange({ ...state, open: false })} shape="square" size="sm" variant="ghost" />
      </div>
      {/* Off the corner on its diagonal, the same few pixels out at any size. For the pointer only: the keyboard resizes with + and -. */}
      <div aria-hidden className={cn('absolute -right-5.5 -bottom-5.5 size-4 cursor-nwse-resize touch-none rounded-full border-2 border-kumo-line bg-kumo-base', ON_DEMAND)} {...resize} />
    </div>
  );
}

/**
 * A QR code to put up on a shared screen, for people to scan from across the room. The QR code button
 * in the top left corner, where every screen has it (`QrCodeButton`), brings it out and puts it away;
 * out, it can be dragged anywhere and resized from its corner.
 * It's drawn in the text colour on nothing, so it blends in and inverts with the colour mode, unless
 * its background is switched on, for a busy screen behind it. Where it is, and whether it's out, last
 * the browser session (`storageKey`). Fills what holds it, which should be positioned, and lets clicks through but on its own parts.
 */
export function FloatingQrCode({ url, storageKey }: FloatingQrCodeProps) {
  const [ref, area] = useElementSize();
  const [state, setState] = useSessionState(storageKey, parseFloatingQrState, INITIAL_FLOATING_QR_STATE);
  return (
    <div className="pointer-events-none absolute inset-0" ref={ref}>
      {state.open && area.width > 0 && <PlacedQrCode area={area} onChange={setState} state={state} url={url} />}
      <div className={cn(QR_CODE_BUTTON_CORNER, 'pointer-events-auto')}>
        <QrCodeButton
          aria-expanded={state.open}
          aria-label={state.open ? 'Hide QR code' : 'Show QR code'}
          onClick={() => setState({ ...state, open: !state.open })}
        />
      </div>
    </div>
  );
}
