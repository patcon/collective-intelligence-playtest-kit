import { Button } from '@cloudflare/kumo';
import { GearSixIcon, QuestionIcon } from '@phosphor-icons/react';
import { nextColorMode } from '../colorMode/colorMode.ts';
import { COLOR_MODE_ICONS, colorModeButtonLabel } from '../colorMode/colorModeLabels.ts';
import { useColorMode } from '../colorMode/useColorMode.ts';
import { inDemoFrame, requestDemoPanel } from '../demoFrame/demoFrame.ts';

/** Read once: a page doesn't move between frames. */
const IN_DEMO_FRAME = inDemoFrame();

/**
 * For a page's header: when the page is the demo shell's main view on a phone, the demo's own
 * controls, which the shell has no room for: the colour mode, "about this demo", and a gear opening
 * the demo's tools. Anywhere else (on its own, or in the desktop demo's phone), nothing.
 */
export function DemoControls() {
  const [mode, setMode] = useColorMode();
  if (!IN_DEMO_FRAME) {
    return null;
  }
  const label = colorModeButtonLabel(mode);
  return (
    <>
      <Button aria-label={label} icon={COLOR_MODE_ICONS[mode]} onClick={() => setMode(nextColorMode(mode))} shape="square" size="sm" title={label} variant="ghost" />
      <Button aria-label="About this demo" icon={QuestionIcon} onClick={() => requestDemoPanel('info')} shape="square" size="sm" title="About this demo" variant="ghost" />
      <Button aria-label="Demo tools" icon={GearSixIcon} onClick={() => requestDemoPanel('tools')} shape="square" size="sm" title="Demo tools" variant="ghost" />
    </>
  );
}
