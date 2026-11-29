import { sessionId, unlockAudio, useWakeLock } from '@playtest-kit/common';
import { StartScreen } from '@playtest-kit/ui';
import { useState } from 'react';
import { ArrivalView } from '../participant/ArrivalView.tsx';
import { participantRoom } from '../room/client.ts';
import type { ToParticipant } from '../room/protocol.ts';

const { RoomProvider, useRoomMessages, useSendOnOpen } = participantRoom;

const READY = { type: 'ready' } as const;

function ParticipantFlow() {
  const [started, setStarted] = useState(false);
  const [view, setView] = useState<ToParticipant | null>(null);
  const wakeLock = useWakeLock(started);
  useRoomMessages(setView);
  // Sent again on every reconnect, so a room that restarted still counts this phone.
  useSendOnOpen(started ? READY : null);

  if (!started) {
    return (
      <StartScreen
        instruction="Turn your sound up. Your screen will brighten, and the sound swell, as the room fills."
        onStart={() => {
          unlockAudio();
          setStarted(true);
        }}
        startLabel="Ready for Demo"
        title="Arrivals"
        warning={wakeLock.supported ? null : "This browser can't keep the screen awake, so tap it now and then."}
      />
    );
  }
  return <ArrivalView view={view} />;
}

/**
 * `/participate`: this phone as someone arriving. It connects straight away, so the count is here
 * by the time the start screen is tapped; the tap unlocks audio, keeps the screen awake, and tells
 * the room to count this phone in. Its connection id is kept per tab, so a reload isn't counted twice.
 */
export function Participate({ room }: { room: string }) {
  return (
    <RoomProvider id={sessionId('participant')} role="participant" room={room}>
      <ParticipantFlow />
    </RoomProvider>
  );
}
