import { RoomStatusDot } from '@playtest-kit/ui';
import { useState } from 'react';
import { Presentation } from '../presentation/Presentation.tsx';
import { tallyRoom } from '../room/client.ts';
import type { PresentationMode } from '../room/presentationMode.ts';
import { ROOM } from '../room/protocol.ts';
import { PageLoading } from './PageLoading.tsx';

const { RoomProvider, useRoomMessages, useRoomStatus } = tallyRoom;

/** The presentation mode as the room last sent it, or null until it has. */
function usePresentationMode(): PresentationMode | null {
  const [mode, setMode] = useState<PresentationMode | null>(null);
  useRoomMessages((msg) => setMode(msg.presentation));
  return mode;
}

/** The page inside the room: whatever the host has it show, and a dot, so a dropped connection shows. */
function PresentScreen() {
  const mode = usePresentationMode();
  const status = useRoomStatus();
  if (!mode) {
    return <PageLoading />;
  }
  return (
    <>
      <Presentation mode={mode} />
      <span className="absolute top-4 right-4">
        <RoomStatusDot status={status} />
      </span>
    </>
  );
}

/**
 * `/present`: the room's shared screen, for a projector or a TV. It joins as a viewer, so it isn't
 * counted, and shows what the host's presentation mode says, following it live.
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
