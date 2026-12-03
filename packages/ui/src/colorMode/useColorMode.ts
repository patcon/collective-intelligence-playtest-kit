import { useSyncExternalStore } from 'react';
import type { ColorMode } from './colorMode.ts';
import { getColorMode, setColorMode, subscribeColorMode } from './colorModeStore.ts';

/** The colour mode picked (see `startColorMode`), and a setter that applies it to every page on the origin. */
export function useColorMode(): [ColorMode, (mode: ColorMode) => void] {
  return [useSyncExternalStore(subscribeColorMode, getColorMode), setColorMode];
}
