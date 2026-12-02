import { DemoControls, RoomStatusDot, ShareQrButton } from '@playtest-kit/ui';
import type { ReactNode } from 'react';
import { tallyRoom } from '../room/client.ts';

/**
 * A phone page's top row: the QR code for opening this page elsewhere, its `title` if it has one, any
 * `action`, the demo's controls when it's the demo's main view on a phone, and a dot for the connection
 * (grey rather than green when `lurking`, only looking on).
 */
export function PhoneHeader({ title, action, lurking }: { title?: string; action?: ReactNode; lurking?: boolean }) {
  const status = tallyRoom.useRoomStatus();
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 px-2">
      <ShareQrButton />
      <div className="flex-1">{title && <h1 className="text-base font-semibold">{title}</h1>}</div>
      {action}
      <DemoControls />
      <span className="flex size-8 items-center justify-center">
        <RoomStatusDot lurking={lurking} status={status} />
      </span>
    </header>
  );
}
