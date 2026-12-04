import type { ReactNode } from 'react';
import type { DemoLayout } from './lib/demoLayout.ts';

/** A page for one of the demo's phones, by path or URL. It's shown in an iframe, so it runs as it would on its own. */
export type PageSrc = string;

/** One device on a `DeviceStageCarousel`: what it is, what it shows, and what it's called. */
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

/** The space a device is shrunk to fit, in CSS pixels. */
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

export interface DemoShellProps {
  /** The demo's title and description: on the page on desktop, behind a `?` button on a phone. */
  info: ReactNode;
  /** The emcee's page: the phone's main screen. */
  emcee: PageSrc;
  /** A participant's page: in a drawer on a phone, and the phone's other side on desktop. */
  participant: PageSrc;
  /**
   * The room's shared page, for a projector or a TV: on desktop, a projection screen, where `layout`
   * puts it. Not shown on a phone.
   */
  presentation?: PageSrc;
  /**
   * How the desktop demo shows its devices (see `DEMO_LAYOUTS`): the projection screen one of a
   * carousel's, after the phones; lowered behind them on demand; or all of them at once, as in a
   * room. If not given, the page's query
   * string can ask for one (`?layout=pull-down-screen`); otherwise it's a carousel.
   */
  layout?: DemoLayout;
  /** Demo-only screens: tabs beside the emcee's on a phone, panels beside the phone on desktop. */
  tools?: ReadonlyArray<DemoTool>;
  /**
   * What the desktop phone's address bar shows and opens for each page, if not the page's own: for a
   * stand-in page, such as a story's, the address it stands in for.
   */
  addresses?: { emcee?: string; participant?: string; presentation?: string };
}

/**
 * On a phone, `DemoShellToolDrawer` shows only the emcee's page, which brings its own participant
 * preview; so a participant's page (`participant`) is optional, and only for the desktop phone's other side.
 */
export type DemoShellToolDrawerProps = Omit<DemoShellProps, 'participant'> & { participant?: PageSrc };
