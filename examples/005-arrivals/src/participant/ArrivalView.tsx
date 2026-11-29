import { RoomStatusBadge } from '@playtest-kit/ui';
import { useArrivalSound } from '../hooks/effects/useArrivalSound.ts';
import { usePlayback } from '../hooks/effects/usePlayback.ts';
import { participantRoom } from '../room/client.ts';
import type { ToParticipant } from '../room/protocol.ts';
import { ActivityCard } from './ActivityCard.tsx';
import { ArrivalCanvas, fillOf } from './ArrivalCanvas.tsx';

const { useRoomStatus } = participantRoom;

/**
 * The canvas, or the activity over it, with a badge only if the connection drops. What a phone on
 * `/participate` shows, and the presentation view on `/present` too.
 */
export function ArrivalView({ view }: { view: ToParticipant | null }) {
  const status = useRoomStatus();
  const { stage, count } = usePlayback(view);
  const threshold = view?.threshold ?? 0;
  const arrived = stage === 'finale' || stage === 'activity';
  // Silent until the room says otherwise, so a phone never starts out loud.
  useArrivalSound(view?.sound ?? 'deepNote', stage, fillOf(count, threshold, arrived), view?.soundBeforeJoin ?? false);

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
