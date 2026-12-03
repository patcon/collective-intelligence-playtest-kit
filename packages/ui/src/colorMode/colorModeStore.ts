import { parseColorMode, resolveColorMode, STORAGE_KEY } from './colorMode.ts';
import type { ColorMode } from './colorMode.ts';

const DARK_QUERY = '(prefers-color-scheme: dark)';
const listeners = new Set<() => void>();

function readStored(): ColorMode {
  try {
    return parseColorMode(localStorage.getItem(STORAGE_KEY));
  } catch {
    return 'auto';
  }
}

let current: ColorMode = 'auto';

/** Puts the resolved mode on `<html data-mode>`, where Kumo and the demo shell's theme both read it. */
function apply(): void {
  document.documentElement.dataset.mode = resolveColorMode(current, window.matchMedia(DARK_QUERY).matches);
}

function update(mode: ColorMode): void {
  current = mode;
  apply();
  for (const listener of listeners) {
    listener();
  }
}

/**
 * Applies the stored colour mode to this page now, and keeps it applied: when the device's preference
 * changes, and when another page on the origin picks a mode (the `storage` event reaches same-origin
 * iframes too, so a demo's phones follow its picker). Call once, before the first render.
 */
export function startColorMode(): void {
  current = readStored();
  apply();
  window.matchMedia(DARK_QUERY).addEventListener('change', apply);
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      update(parseColorMode(event.newValue));
    }
  });
}

/** Picks a mode for this page and every other page on the origin. */
export function setColorMode(mode: ColorMode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Storage blocked: the pick still applies to this page, just not to others or after a reload.
  }
  update(mode);
}

export function subscribeColorMode(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getColorMode(): ColorMode {
  return current;
}
