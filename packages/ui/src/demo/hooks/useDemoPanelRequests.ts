import { useState } from 'react';
import { demoPanelRequested } from '../../demoIframe/demoIframe.ts';
import type { DemoPanel } from '../../demoIframe/demoIframe.ts';

type IframeRef = (frame: HTMLIFrameElement | null) => () => void;

/**
 * A ref for the iframe of a page whose requests for the shell's panels (its gear or `?`, see
 * `requestDemoPanel`) call `onRequest`'s handler for that panel. The handlers are taken once, with the
 * ref callback (made once, as in `useElementSize`), so they must be the same functions every render.
 */
export function useDemoPanelRequests(onRequest: Record<DemoPanel, () => void>): IframeRef {
  const [ref] = useState<IframeRef>(() => (frame: HTMLIFrameElement | null) => {
    if (!frame) {
      return () => {};
    }
    const onMessage = (event: MessageEvent) => {
      const panel = event.source === frame.contentWindow && event.origin === window.location.origin ? demoPanelRequested(event.data) : null;
      if (panel) {
        onRequest[panel]();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  });
  return ref;
}
