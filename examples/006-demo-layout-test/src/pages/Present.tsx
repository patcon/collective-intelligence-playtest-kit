import { FloatingQrCode, RoomStatusDot } from '@playtest-kit/ui';
import { useState } from 'react';
import { Presentation } from '../presentation/Presentation.tsx';
import { tallyRoom } from '../room/client.ts';
import { ROOM } from '../room/protocol.ts';
import type { ToClient } from '../room/protocol.ts';
import { PageLoading } from './PageLoading.tsx';

const { RoomProvider, useRoomMessages, useRoomStatus } = tallyRoom;

/** The room as it last said: who's here, and what to show. Null until it has. */
function useRoomSnapshot(): ToClient | null {
  const [snapshot, setSnapshot] = useState<ToClient | null>(null);
  useRoomMessages(setSnapshot);
  return snapshot;
}

/** Where the QR code takes whoever scans it: the page participants join from. */
const JOIN_URL = new URL('/participate', window.location.origin).href;

/** The page inside the room: whatever the host has it show, and a dot, so a dropped connection shows. */
function PresentScreen() {
  const room = useRoomSnapshot();
  const status = useRoomStatus();
  if (!room) {
    return <PageLoading />;
  }
  return (
    <>
      <Presentation mode={room.presentation} people={room.people} />
      <span className="absolute top-4 right-4">
        <RoomStatusDot status={status} />
      </span>
      <FloatingQrCode storageKey="playtest-kit:present-qr" url={JOIN_URL} />
    </>
  );
}

/**
 * `/present`: the room's shared front screen. It joins as a viewer, so it isn't counted, and shows
 * what the host's presentation mode says, following it live, with a QR code for joining that can be
 * brought out and put anywhere on it.
 */
export function Present() {
  return (
    <RoomProvider role="viewer" room={ROOM}>
      <main className="relative h-dvh overflow-hidden bg-kumo-base text-kumo-default">
        <PresentScreen />
      </main>
    </RoomProvider>
  );
}
