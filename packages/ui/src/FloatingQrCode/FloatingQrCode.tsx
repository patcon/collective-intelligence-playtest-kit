import { Button } from '@cloudflare/kumo';
import { QrCodeIcon, SquareIcon, XIcon } from '@phosphor-icons/react';
import type { KeyboardEvent } from 'react';
import { useElementSize } from '../demo/hooks/useElementSize.ts';
import { cn } from '../demo/lib/cn.ts';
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

/** Room above the code for its buttons, which sit outside it so as not to cover it; below it, if it's nearer the top than this. */
const TOOLBAR_ROOM = 40;

/** The code, opened: moved by dragging it or with the arrow keys, resized from its corner or with `+` and `-`. */
function PlacedQrCode({ url, area, state, onChange }: { url: string; area: Area; state: FloatingQrState; onChange: (state: FloatingQrState) => void }) {
  const { d, size } = qrPath(url);
  const box = boxOf(state.placement, area);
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
      <svg
        aria-label={`QR code for ${url}`}
        className={cn('size-full cursor-move touch-none text-kumo-default', state.background && 'rounded-xl bg-kumo-base shadow-lg ring-1 ring-kumo-line')}
        role="img"
        shapeRendering="crispEdges"
        viewBox={`0 0 ${size} ${size}`}
        {...move}
      >
        <path d={d} fill="currentColor" />
      </svg>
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
        <Button aria-label="Hide QR code" icon={XIcon} onClick={() => onChange({ ...state, open: false })} shape="square" size="sm" variant="ghost" />
      </div>
      {/* For the pointer only: the keyboard resizes with + and -. */}
      <div aria-hidden className={cn('absolute -right-1.5 -bottom-1.5 size-4 cursor-nwse-resize touch-none rounded-full border-2 border-kumo-line bg-kumo-base', ON_DEMAND)} {...resize} />
    </div>
  );
}

/**
 * A QR code to put up on a shared screen, for people to scan from across the room. A faint button in
 * the bottom left corner brings it out; then it can be dragged anywhere and resized from its corner.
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
      {!state.open && (
        <Button
          aria-label="Show QR code"
          className="pointer-events-auto absolute bottom-4 left-4 opacity-40 hover:opacity-100 focus-visible:opacity-100"
          icon={QrCodeIcon}
          onClick={() => setState({ ...state, open: true })}
          shape="square"
          size="sm"
          variant="ghost"
        />
      )}
    </div>
  );
}
