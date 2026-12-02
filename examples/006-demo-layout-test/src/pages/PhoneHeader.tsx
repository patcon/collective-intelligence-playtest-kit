import { DemoControls, RoomStatusDot, ShareQrButton } from '@playtest-kit/ui';
import type { ReactNode } from 'react';
import { tallyRoom } from '../room/client.ts';

/**
 * A phone page's top row: the QR code for opening this page elsewhere (unless not `share`: an empty
 * space in its place, so the row doesn't shift), its `title` if it has one, any
 * `action`, the demo's controls when it's the demo's main view on a phone, and a dot for the connection
 * (grey rather than green when `lurking`, only looking on).
 */
export function PhoneHeader({ title, action, lurking, share = true }: { title?: string; action?: ReactNode; lurking?: boolean; share?: boolean }) {
  const status = tallyRoom.useRoomStatus();
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 px-2">
      {share ? <ShareQrButton /> : <span className="size-8" />}
      <div className="flex-1">{title && <h1 className="text-base font-semibold">{title}</h1>}</div>
      {action}
      <DemoControls />
      <span className="flex size-8 items-center justify-center">
        <RoomStatusDot lurking={lurking} status={status} />
      </span>
    </header>
  );
}
