import { Button } from '@cloudflare/kumo';
import { GearSixIcon, QuestionIcon } from '@phosphor-icons/react';
import { inDemoIframe, requestDemoPanel } from '../demoIframe/demoIframe.ts';

/** Read once: a page doesn't move between iframes. */
const IN_DEMO_IFRAME = inDemoIframe();

/**
 * For a page's header: when the page is the demo shell's main view on a phone, the demo's own
 * controls, which the shell has no room for: "about this demo", and a gear opening the demo's tools.
 * Anywhere else (on its own, or in the desktop demo's phone), nothing.
 */
export function DemoControls() {
  if (!IN_DEMO_IFRAME) {
    return null;
  }
  return (
    <>
      <Button aria-label="About this demo" icon={QuestionIcon} onClick={() => requestDemoPanel('info')} shape="square" size="sm" title="About this demo" variant="ghost" />
      <Button aria-label="Demo tools" icon={GearSixIcon} onClick={() => requestDemoPanel('tools')} shape="square" size="sm" title="Demo tools" variant="ghost" />
    </>
  );
}
