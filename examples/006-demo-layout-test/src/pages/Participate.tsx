import { Button, Loader } from '@cloudflare/kumo';
import { sessionId } from '@playtest-kit/common';
import { HandTapIcon } from '@phosphor-icons/react';
import { tallyRoom } from '../room/client.ts';
import { OBSERVE_PARAM, ROOM } from '../room/protocol.ts';
import { useTally } from '../room/useTally.ts';
import { PhoneHeader } from './PhoneHeader.tsx';

const { RoomProvider, useRoomSend } = tallyRoom;

/** Kept per tab, so a reload is the same person, and another tab (or the demo's drawer) is someone else. */
const ID = sessionId('participant');

/** `?observe`: looking only, as the emcee's hidden preview does. */
const OBSERVING = new URLSearchParams(window.location.search).has(OBSERVE_PARAM);

function TapCounter() {
  const send = useRoomSend();
  const people = useTally();
  if (!people) {
    return <Loader />;
  }
  const count = people.find((tally) => tally.id === ID)?.count ?? 0;
  return (
    <>
      <p className="text-6xl font-semibold tabular-nums">{count}</p>
      <Button
        className="h-16 w-48 text-lg"
        disabled={OBSERVING}
        icon={HandTapIcon}
        onClick={() => send({ type: 'increment' })}
        variant="primary"
      >
        Tap
      </Button>
    </>
  );
}

/**
 * `/participate`: one big button, and how many times you've pressed it. With `?observe`, the same
 * page as a viewer, who isn't counted and can't tap.
 */
export function Participate() {
  return (
    <RoomProvider id={ID} role={OBSERVING ? 'viewer' : 'participant'} room={ROOM}>
      <main className="flex h-dvh flex-col">
        <PhoneHeader />
        <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
          <TapCounter />
        </div>
      </main>
    </RoomProvider>
  );
}
