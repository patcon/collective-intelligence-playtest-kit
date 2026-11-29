import { ArrivalFlow } from '../participant/ArrivalFlow.tsx';
import { participantRoom } from '../room/client.ts';

const { RoomProvider } = participantRoom;

/**
 * `/present`: the presentation view. Everything `/participate` shows, start screen included (browsers
 * only play sound after a tap), but connected as a `viewer`, which the room sends views to but never
 * counts and doesn't listen to.
 */
export function Present({ room }: { room: string }) {
  return (
    <RoomProvider role="viewer" room={room}>
      <ArrivalFlow countIn={false} />
    </RoomProvider>
  );
}
