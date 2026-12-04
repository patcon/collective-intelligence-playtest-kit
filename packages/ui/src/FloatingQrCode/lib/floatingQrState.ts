import { DEFAULT_QR_PLACEMENT, parseQrPlacement } from './qrPlacement.ts';
import type { QrPlacement } from './qrPlacement.ts';

/** What the page keeps about its QR code for the browser session: whether it's out, on a background, and where. */
export interface FloatingQrState {
  open: boolean;
  background: boolean;
  placement: QrPlacement;
}

export const INITIAL_FLOATING_QR_STATE: FloatingQrState = { background: false, open: false, placement: DEFAULT_QR_PLACEMENT };

/** `value` as the QR code's state, if it is one, as read back from storage. */
export function parseFloatingQrState(value: unknown): FloatingQrState | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const { open, background, placement }: { open?: unknown; background?: unknown; placement?: unknown } = value;
  const parsed = parseQrPlacement(placement);
  return typeof open === 'boolean' && typeof background === 'boolean' && parsed ? { background, open, placement: parsed } : null;
}
