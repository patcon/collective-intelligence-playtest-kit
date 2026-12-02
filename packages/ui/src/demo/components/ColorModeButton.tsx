import { DesktopIcon, MoonIcon, SunIcon } from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { nextColorMode } from '../../colorMode/colorMode.ts';
import type { ColorMode } from '../../colorMode/colorMode.ts';
import { useColorMode } from '../../colorMode/useColorMode.ts';
import { Button } from '../shadcn/button.tsx';

const ICONS: Record<ColorMode, Icon> = { auto: DesktopIcon, dark: MoonIcon, light: SunIcon };
const LABELS: Record<ColorMode, string> = { auto: 'Auto (device)', dark: 'Dark', light: 'Light' };

/** An icon button cycling auto → light → dark, showing the current pick. Applies to the demo's phones too. */
export function ColorModeButton() {
  const [mode, setMode] = useColorMode();
  const ModeIcon = ICONS[mode];
  const label = `Colour mode: ${LABELS[mode]}. Switch to ${LABELS[nextColorMode(mode)].toLowerCase()}`;
  return (
    <Button aria-label={label} onClick={() => setMode(nextColorMode(mode))} size="icon-sm" title={label} variant="ghost">
      <ModeIcon />
    </Button>
  );
}
