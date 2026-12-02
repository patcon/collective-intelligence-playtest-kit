import { nextColorMode } from '../../colorMode/colorMode.ts';
import { COLOR_MODE_ICONS, colorModeButtonLabel } from '../../colorMode/colorModeLabels.ts';
import { useColorMode } from '../../colorMode/useColorMode.ts';
import { Button } from '../shadcn/button.tsx';

/** An icon button cycling auto → light → dark, showing the current pick. Applies to the demo's phones too. */
export function ColorModeButton() {
  const [mode, setMode] = useColorMode();
  const ModeIcon = COLOR_MODE_ICONS[mode];
  const label = colorModeButtonLabel(mode);
  return (
    <Button aria-label={label} onClick={() => setMode(nextColorMode(mode))} size="icon-sm" title={label} variant="ghost">
      <ModeIcon />
    </Button>
  );
}
