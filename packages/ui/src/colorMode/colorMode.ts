/** What someone picked: a fixed mode, or whatever their device prefers. */
export type ColorMode = 'light' | 'dark' | 'auto';

export const COLOR_MODES: ReadonlyArray<ColorMode> = ['auto', 'light', 'dark'];

/** Kept in localStorage under this, so every page on the origin (iframes included) shares it. */
export const STORAGE_KEY = 'playtest-kit:color-mode';

export function parseColorMode(value: unknown): ColorMode {
  return value === 'light' || value === 'dark' ? value : 'auto';
}

/** The mode to show: the pick, or for `auto`, the device's preference. */
export function resolveColorMode(mode: ColorMode, prefersDark: boolean): 'light' | 'dark' {
  if (mode === 'auto') {
    return prefersDark ? 'dark' : 'light';
  }
  return mode;
}

/** The mode after `mode`, for a button that cycles through them. */
export function nextColorMode(mode: ColorMode): ColorMode {
  const index = COLOR_MODES.indexOf(mode);
  return COLOR_MODES[(index + 1) % COLOR_MODES.length] ?? 'auto';
}
