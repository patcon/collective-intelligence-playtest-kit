import { RoomStatusBadge } from '@playtest-kit/ui';
import { useArrivalSound } from '../hooks/effects/useArrivalSound.ts';
import { usePlayback } from '../hooks/effects/usePlayback.ts';
import { participantRoom } from '../room/client.ts';
import type { ToParticipant } from '../room/protocol.ts';
import { ActivityCard } from './ActivityCard.tsx';
import { ArrivalCanvas, fillOf } from './ArrivalCanvas.tsx';

const { useRoomStatus } = participantRoom;

/**
 * The room's settings until its first view arrives: no threshold yet, so the canvas is empty, and
 * silent until the room says otherwise, so a phone never starts out loud.
 */
const BEFORE_FIRST_VIEW: Pick<ToParticipant, 'threshold' | 'sound' | 'soundBeforeJoin' | 'visual' | 'showNumbers'> = {
  showNumbers: true,
  sound: 'deepNote',
  soundBeforeJoin: false,
  threshold: 0,
  visual: 'darkToLight',
};

/**
 * The canvas, or the activity over it, with a badge only if the connection drops. What a phone on
 * `/participate` shows, and the presentation view on `/present` too.
 */
export function ArrivalView({ view }: { view: ToParticipant | null }) {
  const status = useRoomStatus();
  const { stage, count } = usePlayback(view);
  const { threshold, sound, soundBeforeJoin, visual, showNumbers } = view ?? BEFORE_FIRST_VIEW;
  const arrived = stage === 'finale' || stage === 'activity';
  useArrivalSound(sound, stage, fillOf(count, threshold, arrived), soundBeforeJoin);

  return (
    <>
      {/* Still there under the activity, so the activity fades in over the full screen. */}
      <ArrivalCanvas arrived={arrived} count={count} inFinale={stage === 'finale'} showNumbers={showNumbers} threshold={threshold} visual={visual} />
      {stage === 'activity' && <ActivityCard />}
      {status === 'closed' && (
        <div className="fixed top-4 right-4">
          <RoomStatusBadge status={status} />
        </div>
      )}
    </>
  );
}
