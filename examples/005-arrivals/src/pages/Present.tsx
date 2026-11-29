import { unlockAudio, useWakeLock } from '@playtest-kit/common';
import { StartScreen } from '@playtest-kit/ui';
import { useState } from 'react';
import { ArrivalView } from '../participant/ArrivalView.tsx';
import { participantRoom } from '../room/client.ts';
import type { ToParticipant } from '../room/protocol.ts';

const { RoomProvider, useRoomMessages } = participantRoom;

function PresentFlow() {
  const [started, setStarted] = useState(false);
  const [view, setView] = useState<ToParticipant | null>(null);
  const wakeLock = useWakeLock(started);
  useRoomMessages(setView);

  if (!started) {
    return (
      <StartScreen
        instruction="What every phone sees and hears, for the big screen. It isn't counted as a participant."
        onStart={() => {
          unlockAudio();
          setStarted(true);
        }}
        startLabel="Start presentation"
        title="Arrivals"
        warning={wakeLock.supported ? null : "This browser can't keep the screen awake, so tap it now and then."}
      />
    );
  }
  return <ArrivalView view={view} />;
}

/**
 * `/present`: the presentation view. The same canvas and sound as `/participate`, connected as a
 * `viewer`, which the room sends views to but never counts and doesn't listen to. The start tap is
 * still needed, since browsers only play sound after one.
 */
export function Present({ room }: { room: string }) {
  return (
    <RoomProvider role="viewer" room={room}>
      <PresentFlow />
    </RoomProvider>
  );
}
