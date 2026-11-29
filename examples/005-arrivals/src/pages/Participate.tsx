import { sessionId, unlockAudio, useWakeLock } from '@playtest-kit/common';
import { RoomStatusBadge, StartScreen } from '@playtest-kit/ui';
import { useState } from 'react';
import { useDeepNote } from '../hooks/effects/useDeepNote.ts';
import { usePlayback } from '../hooks/effects/usePlayback.ts';
import { ActivityCard } from '../participant/ActivityCard.tsx';
import { ArrivalCanvas, fillOf } from '../participant/ArrivalCanvas.tsx';
import { participantRoom } from '../room/client.ts';
import type { ToParticipant } from '../room/protocol.ts';

const { RoomProvider, useRoomMessages, useRoomStatus, useSendOnOpen } = participantRoom;

const READY = { type: 'ready' } as const;

/** The canvas, or the activity over it, with a badge only if the connection drops. */
function ArrivalView({ view }: { view: ToParticipant | null }) {
  const status = useRoomStatus();
  const { stage, count } = usePlayback(view);
  const threshold = view?.threshold ?? 0;
  const arrived = stage === 'finale' || stage === 'activity';
  useDeepNote(stage, fillOf(count, threshold, arrived));

  return (
    <>
      {/* Still there under the activity, so the activity fades in over the white screen. */}
      <ArrivalCanvas arrived={arrived} count={count} threshold={threshold} />
      {stage === 'activity' && <ActivityCard />}
      {status === 'closed' && (
        <div className="fixed top-4 right-4">
          <RoomStatusBadge status={status} />
        </div>
      )}
    </>
  );
}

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
