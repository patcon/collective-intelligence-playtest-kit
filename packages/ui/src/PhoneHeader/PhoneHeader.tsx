import type { RoomStatus } from '@playtest-kit/common';
import type { ReactNode } from 'react';
import { DemoControls } from '../DemoControls/DemoControls.tsx';
import { RoomStatusDot } from '../RoomStatusDot/RoomStatusDot.tsx';
import { ShareQrButton } from '../ShareQrButton/ShareQrButton.tsx';
import type { SharePage } from '../ShareQrButton/ShareQrButton.tsx';

export interface PhoneHeaderProps {
  /** This device's connection to the room, for the dot at the end. */
  status: RoomStatus;
  /** The page's name, such as "Emcee"; none on a participant's page. */
  title?: string;
  /** Buttons after the title, such as a Preview and a `ColorModeToggle`. */
  actions?: ReactNode;
  /**
   * Before the dot: the demo's or the app's own controls, such as a gear opening a tools drawer. By
   * default the demo shell's (`DemoControls`), which show only when the page is the shell's main view.
   */
  controls?: ReactNode;
  /** Only looking on ("lurking", to people): the dot is grey rather than green while connected. */
  readOnly?: boolean;
  /** What the QR code opens, if not this page: such as a participant's page, for their view in an emcee's preview. */
  shareUrl?: string;
  /** Pages to choose between in the QR code's screen, a tab each, rather than just this one: such as an emcee's, a participant's and the room's shared screen. */
  sharePages?: ReadonlyArray<SharePage>;
}

/**
 * A phone page's top row: the QR code for opening this page elsewhere, its title, any actions, any
 * controls, and a dot for the connection. Nothing in it needs a frame, though `DemoControls` (the
 * default `controls`) only shows in the demo shell's.
 */
export function PhoneHeader({ status, title, actions, controls = <DemoControls />, readOnly = false, shareUrl, sharePages }: PhoneHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 px-2">
      <ShareQrButton pages={sharePages} url={shareUrl} />
      <div className="min-w-0 flex-1">{title && <h1 className="truncate text-base font-semibold">{title}</h1>}</div>
      {actions}
      {controls}
      <span className="flex size-8 shrink-0 items-center justify-center">
        <RoomStatusDot readOnly={readOnly} status={status} />
      </span>
    </header>
  );
}
