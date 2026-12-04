/**
 * How the desktop demo shows its devices: `carousel` cycles one at a time through the phones and the
 * projection screen; `pull-down-screen` shows the phones, and lowers the projection screen behind
 * them on demand; `all-devices` shows them all at once, as in a room.
 */
export const DESKTOP_LAYOUTS = ['carousel', 'pull-down-screen', 'all-devices'] as const;
export type DesktopLayout = (typeof DESKTOP_LAYOUTS)[number];

/**
 * How the demo looks on a phone: `tool-drawer` fills the screen with the emcee's page, whose header
 * opens the tools in a drawer; `tabs` puts the emcee's page and the tools in tabs, with a
 * participant's page in a drawer.
 */
export const MOBILE_LAYOUTS = ['tool-drawer', 'tabs'] as const;
export type MobileLayout = (typeof MOBILE_LAYOUTS)[number];

/** The demo's layout on each kind of screen. */
export interface DemoLayouts {
  desktop: DesktopLayout;
  mobile: MobileLayout;
}

/** `value` if it's one of `options`, otherwise the first of them. */
function oneOf<T extends string>(options: readonly [T, ...Array<T>], value: string | null): T {
  return options.find((option) => option === value) ?? options[0];
}

/**
 * The layouts a query string asks for (`?desktop=pull-down-screen&mobile=tool-drawer`), each the
 * first of its kind (`carousel`, `tool-drawer`) if it names none we have.
 */
export function demoLayoutsFrom(search: string): DemoLayouts {
  const params = new URLSearchParams(search);
  return { desktop: oneOf(DESKTOP_LAYOUTS, params.get('desktop')), mobile: oneOf(MOBILE_LAYOUTS, params.get('mobile')) };
}
