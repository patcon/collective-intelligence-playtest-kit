/** The message a page in a frame sends its parent when something covers it, or stops covering it. */
const OVERLAY_MESSAGE = 'playtest-kit:overlay';

interface OverlayMessage {
  type: typeof OVERLAY_MESSAGE;
  covered: boolean;
}

/**
 * Tells the page around this one, if it's in a same-origin frame, whether something now covers this
 * page (a full-screen dialog), so the frame's own controls can step back while it's up. A no-op in a
 * page of its own.
 */
export function announceOverlay(covered: boolean): void {
  if (window.parent !== window) {
    const msg: OverlayMessage = { covered, type: OVERLAY_MESSAGE };
    window.parent.postMessage(msg, window.location.origin);
  }
}

/** Whether `data`, from a `message` event, is a frame's `announceOverlay`, and if so whether it's covered. */
export function overlayCovered(data: unknown): boolean | null {
  if (typeof data !== 'object' || data === null) {
    return null;
  }
  const msg: { type?: unknown; covered?: unknown } = data;
  return msg.type === OVERLAY_MESSAGE && typeof msg.covered === 'boolean' ? msg.covered : null;
}
