import { useState } from 'react';
import { overlayCovered } from '../../frameOverlay/frameOverlay.ts';

type FrameRef = (frame: HTMLIFrameElement | null) => () => void;

/**
 * Whether the page in the frame given the returned ref says something covers it (see
 * `announceOverlay`), such as its full-screen QR code. Back to uncovered whenever the frame loads a
 * page, in case one went while covered. A ref callback made once, as in `useElementSize`.
 */
export function useFrameOverlay(): [ref: FrameRef, covered: boolean] {
  const [covered, setCovered] = useState(false);
  const [ref] = useState<FrameRef>(() => {
    const onLoad = () => setCovered(false);
    return (frame: HTMLIFrameElement | null) => {
      if (!frame) {
        return () => {};
      }
      const onMessage = (event: MessageEvent) => {
        const next = event.source === frame.contentWindow && event.origin === window.location.origin ? overlayCovered(event.data) : null;
        if (next !== null) {
          setCovered(next);
        }
      };
      window.addEventListener('message', onMessage);
      frame.addEventListener('load', onLoad);
      return () => {
        window.removeEventListener('message', onMessage);
        frame.removeEventListener('load', onLoad);
      };
    };
  });
  return [ref, covered];
}
