import { sessionId } from '@playtest-kit/common';
import { ArrivalFlow } from '../participant/ArrivalFlow.tsx';
import { participantRoom } from '../room/client.ts';

const { RoomProvider } = participantRoom;

/**
 * `/participate`: this phone as someone arriving. It connects straight away, so the count is here
 * by the time the start screen is tapped; the tap unlocks audio, keeps the screen awake, and tells
 * the room to count this phone in. Its connection id is kept per tab, so a reload isn't counted twice.
 */
export function Participate({ room }: { room: string }) {
  return (
    <RoomProvider id={sessionId('participant')} role="participant" room={room}>
      <ArrivalFlow countIn />
    </RoomProvider>
  );
}
