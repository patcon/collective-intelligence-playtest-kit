import type { ReactNode } from 'react';
import type { DesktopLayout, MobileLayout } from './lib/demoLayouts.ts';

/** A page for one of the demo's devices, by path or URL. It's shown in an iframe, so it runs as it would on its own. */
export type PageSrc = string;

/** One device on a stage: what it is, what it shows, and what it's called. */
export interface DemoDevice {
  label: string;
  src: PageSrc;
  /** A phone (the default), or a projection screen, for the room's shared page. */
  kind?: 'phone' | 'projector';
  /** The phone's bezel colour classes, so each reads as a different phone, such as `bg-neutral-900`. */
  bezelClassName?: string;
  /** What the address shows and opens, if not `src`: for a stand-in page, such as a story's, the address it stands in for. */
  address?: string;
}

/** The demo's devices, by role: the emcee's phone, and whichever of a participant's phone and the projection screen there are. */
export interface DemoDevices {
  emcee: DemoDevice;
  participant?: DemoDevice;
  presentation?: DemoDevice;
}

/** A device on a stage, showing its page. */
export interface DeviceProps {
  device: DemoDevice;
  /** The space it's shrunk to fit. */
  fit: Dimensions;
  /** Only invisible: its page stays loaded. */
  hidden: boolean;
}

/** A width and height, in CSS pixels, such as the space a device is shrunk to fit. */
export interface Dimensions {
  width: number;
  height: number;
}

/**
 * A demo-only screen, such as a simulator: rendered by the shell itself, not in an iframe. Any state
 * that must outlive switching away from it belongs to the page that renders the shell, not to `content`.
 */
export interface DemoTool {
  id: string;
  label: string;
  content: ReactNode;
  /** Over the label in a tab bar that has room for one, such as the tool drawer's. */
  icon?: ReactNode;
}

/** What every form of the demo shell takes. */
export interface DemoShellBaseProps {
  /** The demo's title and description: on the page on desktop, behind a `?` button on a phone. */
  info: ReactNode;
  /** The emcee's page: the phone's main screen. */
  emcee: PageSrc;
  /** A participant's page: the phone's other side on desktop, and in the `tabs` mobile layout, in a drawer. */
  participant?: PageSrc;
  /**
   * The room's shared page, for a projector or a TV: on desktop, a projection screen, where
   * `desktopLayout` puts it. Not shown on a phone.
   */
  presentation?: PageSrc;
  /** Demo-only screens: beside the phone on desktop; on a phone, tabs or a drawer, as `mobileLayout` has them. */
  tools?: ReadonlyArray<DemoTool>;
  /**
   * What the desktop devices' address bars show and open for each page, if not the page's own: for a
   * stand-in page, such as a story's, the address it stands in for.
   */
  addresses?: { emcee?: string; participant?: string; presentation?: string };
}

/** The desktop shell: the base, and how it shows its devices (`carousel` if not given). */
export interface DemoShellDesktopProps extends DemoShellBaseProps {
  desktopLayout?: DesktopLayout;
}

/** The `tabs` mobile shell puts the participant's page in a drawer, so it needs one. */
export interface DemoShellMobileTabsProps extends DemoShellBaseProps {
  participant: PageSrc;
}

/**
 * The demo shell, which on a phone takes `mobileLayout`'s form (`tool-drawer` if not given), and on desktop,
 * `desktopLayout`'s. Either, if not given, can be asked for in the page's query string
 * (`?desktop=pull-down-screen&mobile=tool-drawer`; see `demoLayoutsFrom`). With `tool-drawer`, the
 * emcee's page brings its own participant preview, so `participant` is only for the desktop phone's
 * other side; `tabs` puts it in a drawer, so needs one.
 */
export type DemoShellProps = DemoShellDesktopProps &
  ({ mobileLayout?: Extract<MobileLayout, 'tool-drawer'> } | { mobileLayout: Extract<MobileLayout, 'tabs'>; participant: PageSrc });
