import { RoomStatusBadge, ShareQrButton } from '@playtest-kit/ui';
import { tallyRoom } from '../room/client.ts';

/** A phone page's top row: the QR code for opening this page elsewhere, its name, and the connection. */
export function PhoneHeader({ title }: { title: string }) {
  const status = tallyRoom.useRoomStatus();
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 px-2">
      <ShareQrButton />
      <h1 className="flex-1 text-base font-semibold">{title}</h1>
      <RoomStatusBadge status={status} />
    </header>
  );
}
