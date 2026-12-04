/**
 * How the desktop demo shows its devices: `carousel` cycles one at a time through the phones and the
 * projection screen; `pull-down-screen` shows the phones, and lowers the projection screen behind them on
 * demand; `all-devices` shows them all at once, as in a room.
 */
export const DEMO_LAYOUTS = ['carousel', 'pull-down-screen', 'all-devices'] as const;
export type DemoLayout = (typeof DEMO_LAYOUTS)[number];

function isDemoLayout(value: string | null): value is DemoLayout {
  return DEMO_LAYOUTS.some((layout) => layout === value);
}

/** The layout a query string (`?layout=pull-down-screen`) asks for, or `carousel` if it names none we have. */
export function demoLayoutFrom(search: string): DemoLayout {
  const asked = new URLSearchParams(search).get('layout');
  return isDemoLayout(asked) ? asked : 'carousel';
}
