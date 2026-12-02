/** The tools drawer: hidden, tucked away as a bar at the bottom, or open. */
export type ToolsDrawerState = 'hidden' | 'peek' | 'open';

export type ToolDrawerAction =
  /** Its gear pressed: open it, or, if it's already fully open, hide it. */
  | { type: 'toggled' }
  /** Its own buttons, or anything else, setting it directly. */
  | { type: 'set'; state: ToolsDrawerState }
  /** It settled at a point, by a swipe or by itself on closing. */
  | { type: 'snapped'; state: Exclude<ToolsDrawerState, 'hidden'> };

/**
 * Where the tools drawer goes. Its gear opens it, or hides it if it's fully open: a tucked-away
 * drawer opens again rather than hiding. Settling at a point (`snapped`) moves it only while it's
 * showing: closing, it settles back at its first point, the peek, which mustn't open it again.
 */
export function reduceToolDrawer(state: ToolsDrawerState, action: ToolDrawerAction): ToolsDrawerState {
  switch (action.type) {
    case 'toggled':
      return state === 'open' ? 'hidden' : 'open';
    case 'set':
      return action.state;
    case 'snapped':
      return state === 'hidden' ? state : action.state;
  }
}
