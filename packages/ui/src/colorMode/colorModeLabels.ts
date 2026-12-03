import { DesktopIcon, MoonIcon, SunIcon } from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { nextColorMode } from './colorMode.ts';
import type { ColorMode } from './colorMode.ts';

export const COLOR_MODE_ICONS: Record<ColorMode, Icon> = { auto: DesktopIcon, dark: MoonIcon, light: SunIcon };

const LABELS: Record<ColorMode, string> = { auto: 'Auto (device)', dark: 'Dark', light: 'Light' };

/** A colour-mode button's name: the current pick, and what pressing it switches to. */
export function colorModeButtonLabel(mode: ColorMode): string {
  return `Colour mode: ${LABELS[mode]}. Switch to ${LABELS[nextColorMode(mode)].toLowerCase()}`;
}
