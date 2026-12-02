import type { DemoPanel } from '../../demoFrame/demoFrame.ts';

/** The tools drawer: hidden, tucked away as a bar at the bottom, or open. */
export type ToolsDrawerState = 'hidden' | 'peek' | 'open';

/** The shell's panels: the tools drawer, and whether the info dialog is up. */
export interface DemoPanels {
  tools: ToolsDrawerState;
  info: boolean;
}

export type DemoPanelsAction =
  | { type: 'requested'; panel: DemoPanel }
  | { type: 'tools'; state: ToolsDrawerState }
  | { type: 'snapped'; state: Exclude<ToolsDrawerState, 'hidden'> }
  | { type: 'info'; open: boolean };

export const INITIAL_DEMO_PANELS: DemoPanels = { info: false, tools: 'hidden' };

/**
 * A page's request (its gear or `?`) opens that panel, or, if it's already fully open, closes it: a
 * tucked-away drawer opens again rather than hiding. The shell's own controls set a panel directly.
 * The drawer settling at a point (`snapped`) moves it only while it's showing: closing, it settles
 * back at its first point, the peek, which mustn't open it again.
 */
export function reduceDemoPanels(panels: DemoPanels, action: DemoPanelsAction): DemoPanels {
  switch (action.type) {
    case 'requested':
      return action.panel === 'tools' ? { ...panels, tools: panels.tools === 'open' ? 'hidden' : 'open' } : { ...panels, info: !panels.info };
    case 'tools':
      return { ...panels, tools: action.state };
    case 'snapped':
      return panels.tools === 'hidden' ? panels : { ...panels, tools: action.state };
    case 'info':
      return { ...panels, info: action.open };
  }
}
