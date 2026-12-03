import { useCallback, useReducer, useState } from 'react';
import { toolDrawerCover } from '../components/ToolDrawer.tsx';
import type { ToolDrawerProps } from '../components/ToolDrawer.tsx';
import { reduceToolDrawer } from '../lib/toolDrawerState.ts';
import type { ToolsDrawerState } from '../lib/toolDrawerState.ts';
import { useWindowHeight } from './useWindowHeight.ts';

export interface ToolDrawerHandle {
  state: ToolsDrawerState;
  /** For a gear: opens the drawer, or hides it if it's fully open. The same function every render. */
  toggle: () => void;
  /** How far from the bottom of the window the page should stop, making room for the drawer: 0 unless its squeeze toggle is on. */
  room: number;
  /** For `<ToolDrawer {...drawerProps} tools={…} />`. */
  drawerProps: Omit<ToolDrawerProps, 'tools'>;
}

/**
 * The state of a `ToolDrawer`: where it is, its squeeze toggle, and how much room the page should
 * leave it. It starts `initial` (hidden, by default), squeeze off. No frames involved: an app page's
 * own gear calls `toggle`, as the demo shell does for a page in its frame.
 */
export function useToolDrawer(initial: ToolsDrawerState = 'hidden', initialSqueeze = false): ToolDrawerHandle {
  const [state, dispatch] = useReducer(reduceToolDrawer, initial);
  const [squeeze, setSqueeze] = useState(initialSqueeze);
  const cover = toolDrawerCover(state, useWindowHeight());
  const toggle = useCallback(() => dispatch({ type: 'toggled' }), []);
  return {
    drawerProps: {
      onSnap: (snapped) => dispatch({ state: snapped, type: 'snapped' }),
      onSqueezeChange: setSqueeze,
      onStateChange: (next) => dispatch({ state: next, type: 'set' }),
      squeeze,
      state,
    },
    room: squeeze ? cover : 0,
    state,
    toggle,
  };
}
