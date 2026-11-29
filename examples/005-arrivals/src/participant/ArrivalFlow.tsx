import { unlockAudio, useWakeLock } from '@playtest-kit/common';
import { StartScreen } from '@playtest-kit/ui';
import { useState } from 'react';
import { participantRoom } from '../room/client.ts';
import type { ToParticipant } from '../room/protocol.ts';
import { ArrivalView } from './ArrivalView.tsx';

const { useRoomMessages, useSendOnOpen } = participantRoom;

const READY = { type: 'ready' } as const;

/**
 * The start screen, then the canvas: what `/participate` and `/present` both show. The tap unlocks
 * audio and keeps the screen awake; with `countIn`, it also tells the room to count this one in.
 */
export function ArrivalFlow({ countIn }: { countIn: boolean }) {
  const [started, setStarted] = useState(false);
  const [view, setView] = useState<ToParticipant | null>(null);
  const wakeLock = useWakeLock(started);
  useRoomMessages(setView);
  // Sent again on every reconnect, so a room that restarted still counts this phone.
  useSendOnOpen(started && countIn ? READY : null);

  if (!started) {
    return (
      <StartScreen
        instruction="Turn your sound up. Your screen will brighten, and the sound swell, as the room fills."
        onStart={() => {
          unlockAudio();
          setStarted(true);
        }}
        startLabel="Ready for Demo"
        title="Arrivals Demo"
        warning={wakeLock.supported ? null : "This browser can't keep the screen awake, so tap it now and then."}
      />
    );
  }
  return <ArrivalView view={view} />;
}
