import { useReducer, useState } from 'react';
import type { ActionDispatch } from 'react';
import { demoPanelRequested } from '../../demoFrame/demoFrame.ts';
import { INITIAL_DEMO_PANELS, reduceDemoPanels } from '../lib/demoPanels.ts';
import type { DemoPanels, DemoPanelsAction } from '../lib/demoPanels.ts';

type FrameRef = (frame: HTMLIFrameElement | null) => () => void;

/**
 * The shell's panels (see `reduceDemoPanels`), changed by requests from the page in the frame given
 * the returned ref (see `requestDemoPanel`), and by the shell's own controls through `dispatch`. A
 * ref callback made once, as in `useFrameOverlay`.
 */
export function useDemoPanelRequests(): [ref: FrameRef, panels: DemoPanels, dispatch: ActionDispatch<[DemoPanelsAction]>] {
  const [panels, dispatch] = useReducer(reduceDemoPanels, INITIAL_DEMO_PANELS);
  const [ref] = useState<FrameRef>(() => (frame: HTMLIFrameElement | null) => {
    if (!frame) {
      return () => {};
    }
    const onMessage = (event: MessageEvent) => {
      const panel = event.source === frame.contentWindow && event.origin === window.location.origin ? demoPanelRequested(event.data) : null;
      if (panel) {
        dispatch({ panel, type: 'requested' });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  });
  return [ref, panels, dispatch];
}
