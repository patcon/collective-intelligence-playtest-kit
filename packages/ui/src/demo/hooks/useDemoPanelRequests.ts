import { useState } from 'react';
import { demoPanelRequested } from '../../demoFrame/demoFrame.ts';
import type { DemoPanel } from '../../demoFrame/demoFrame.ts';

type FrameRef = (frame: HTMLIFrameElement | null) => () => void;

/**
 * A ref for the frame of a page whose requests for the shell's panels (its gear or `?`, see
 * `requestDemoPanel`) call `onRequest`'s handler for that panel. The handlers are taken once, with the
 * ref callback (made once, as in `useElementSize`), so they must be the same functions every render.
 */
export function useDemoPanelRequests(onRequest: Record<DemoPanel, () => void>): FrameRef {
  const [ref] = useState<FrameRef>(() => (frame: HTMLIFrameElement | null) => {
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
