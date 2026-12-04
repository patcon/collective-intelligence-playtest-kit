import { Button } from '@cloudflare/kumo';
import { nextColorMode } from '../colorMode/colorMode.ts';
import { COLOR_MODE_ICONS, colorModeButtonLabel } from '../colorMode/colorModeLabels.ts';
import { useColorMode } from '../colorMode/useColorMode.ts';

/**
 * An icon button for a page's header, cycling auto → light → dark and showing the current pick. It
 * applies to every page on the origin, demo iframes included (see `startColorMode`).
 */
export function ColorModeToggle() {
  const [mode, setMode] = useColorMode();
  const label = colorModeButtonLabel(mode);
  return <Button aria-label={label} icon={COLOR_MODE_ICONS[mode]} onClick={() => setMode(nextColorMode(mode))} shape="square" size="sm" title={label} variant="ghost" />;
}
