import { sessionId, unlockAudio, useWakeLock } from '@playtest-kit/common';
import { RoomStatusBadge, StartScreen } from '@playtest-kit/ui';
import { useState } from 'react';
import { useDeepNote } from '../hooks/effects/useDeepNote.ts';
import { ActivityCard } from '../participant/ActivityCard.tsx';
import { ArrivalCanvas, fillOf } from '../participant/ArrivalCanvas.tsx';
import { participantRoom } from '../room/client.ts';
import type { ToParticipant } from '../room/protocol.ts';

const { RoomProvider, useRoomMessages, useRoomStatus, useSendOnOpen } = participantRoom;

const READY = { type: 'ready' } as const;

function ArrivalView() {
  const [view, setView] = useState<ToParticipant | null>(null);
  const status = useRoomStatus();
  useRoomMessages(setView);
  // Sent again on every reconnect, so a room that restarted still counts this phone.
  useSendOnOpen(READY);
  const phase = view?.phase ?? 'arriving';
  const count = view?.count ?? 0;
  const threshold = view?.threshold ?? 0;
  useDeepNote(phase, fillOf(count, threshold, phase !== 'arriving'));

  return (
    <>
      {/* Still there under the activity, so the activity fades in over the white screen. */}
      <ArrivalCanvas arrived={phase !== 'arriving'} count={count} threshold={threshold} />
      {phase === 'activity' && <ActivityCard />}
      {status === 'open' ? null : (
        <div className="fixed top-4 right-4">
          <RoomStatusBadge status={status} />
        </div>
      )}
    </>
  );
}

/**
 * `/participate`: this phone as someone arriving. The start screen's tap unlocks audio and keeps
 * the screen awake; only then does it join the room, so the count is only of phones ready to play
 * the deep note. Its connection id is kept per tab, so a reload isn't counted twice.
 */
export function Participate({ room }: { room: string }) {
  const [started, setStarted] = useState(false);
  const wakeLock = useWakeLock(started);

  if (!started) {
    return (
      <StartScreen
        instruction="Turn your sound up. Your screen will brighten, and the sound swell, as the room fills."
        onStart={() => {
          unlockAudio();
          setStarted(true);
        }}
        title="Arrivals"
        warning={wakeLock.supported ? null : "This browser can't keep the screen awake, so tap it now and then."}
      />
    );
  }

  return (
    <RoomProvider id={sessionId('participant')} role="participant" room={room}>
      <ArrivalView />
    </RoomProvider>
  );
}
