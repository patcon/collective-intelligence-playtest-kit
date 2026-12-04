/** Set on the iframe of a page that should offer the demo's controls (see `DemoControls`). */
export const DEMO_IFRAME_ATTRIBUTE = 'data-demo-controls';

/** The message a page in a demo's iframe sends its parent, asking it to open one of its panels. */
const PANEL_MESSAGE = 'playtest-kit:demo-panel';

/** The demo shell's panels a page in it can ask for: its tools drawer, or its "about this demo". */
export type DemoPanel = 'tools' | 'info';

/**
 * Whether this page is in an iframe the demo shell has marked for its controls. Only the shell's own
 * (same-origin) iframes can be: elsewhere, `frameElement` is null.
 */
export function inDemoIframe(): boolean {
  return window.frameElement?.hasAttribute(DEMO_IFRAME_ATTRIBUTE) ?? false;
}

/** Asks the demo shell around this page to open `panel`, or close it if it's open. */
export function requestDemoPanel(panel: DemoPanel): void {
  window.parent.postMessage({ panel, type: PANEL_MESSAGE }, window.location.origin);
}

/** Whether `data`, from a `message` event, is an iframe's `requestDemoPanel`, and if so for which panel. */
export function demoPanelRequested(data: unknown): DemoPanel | null {
  if (typeof data !== 'object' || data === null) {
    return null;
  }
  const msg: { type?: unknown; panel?: unknown } = data;
  return msg.type === PANEL_MESSAGE && (msg.panel === 'tools' || msg.panel === 'info') ? msg.panel : null;
}
