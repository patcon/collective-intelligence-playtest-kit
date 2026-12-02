import { Button, Loader } from '@cloudflare/kumo';
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import { tallyRoom } from '../room/client.ts';
import { ROOM } from '../room/protocol.ts';
import { useTally } from '../room/useTally.ts';
import { PhoneHeader } from './PhoneHeader.tsx';
import { TallyList } from './TallyList.tsx';

const { RoomProvider, useRoomSend } = tallyRoom;

function Tallies() {
  const send = useRoomSend();
  const people = useTally();
  if (!people) {
    return <Loader />;
  }
  const total = people.reduce((sum, tally) => sum + tally.count, 0);
  return (
    <>
      <div className="flex items-baseline justify-between">
        <p className="text-sm text-kumo-subtle">{`${people.filter((t) => t.connected).length} here`}</p>
        <p className="text-2xl font-semibold tabular-nums">{`${total} taps`}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <TallyList people={people} />
      </div>
      <Button icon={ArrowCounterClockwiseIcon} onClick={() => send({ type: 'reset' })} variant="secondary">
        Reset
      </Button>
    </>
  );
}

/** `/emcee`: everyone's taps at a glance, and a reset. */
export function Emcee() {
  return (
    <RoomProvider role="host" room={ROOM}>
      <main className="flex h-dvh flex-col">
        <PhoneHeader title="Emcee" />
        <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
          <Tallies />
        </div>
      </main>
    </RoomProvider>
  );
}
