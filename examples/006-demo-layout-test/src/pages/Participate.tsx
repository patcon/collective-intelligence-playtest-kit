import { Button } from '@cloudflare/kumo';
import { sessionId } from '@playtest-kit/common';
import { HandTapIcon, UsersThreeIcon } from '@phosphor-icons/react';
import { useState, useSyncExternalStore } from 'react';
import { tallyRoom } from '../room/client.ts';
import { OBSERVE_HASH, ROOM } from '../room/protocol.ts';
import type { Tally } from '../room/protocol.ts';
import { participantCount } from './participantCount.ts';
import { PageLoading } from './PageLoading.tsx';
import { PhoneHeader } from './PhoneHeader.tsx';

const { RoomProvider, useRoomMessages, useRoomSend } = tallyRoom;

/** Kept per tab, so a reload is the same person, and another tab (or the demo's drawer) is someone else. */
const ID = sessionId('participant');

function subscribeToHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** `#observe`: looking only, as the emcee's hidden preview does. Live, since the preview switches it in place. */
function useObserving(): boolean {
  return useSyncExternalStore(subscribeToHash, () => window.location.hash === OBSERVE_HASH);
}

/** Hands each tally the room sends up to the page, which keeps it while the connection swaps roles. */
function TallyListener({ onPeople }: { onPeople: (people: ReadonlyArray<Tally>) => void }) {
  useRoomMessages((msg) => onPeople(msg.people));
  return null;
}

function TapCounter({ people, observing }: { people: ReadonlyArray<Tally>; observing: boolean }) {
  const send = useRoomSend();
  const count = people.find((tally) => tally.id === ID)?.count ?? 0;
  return (
    <>
      <p className="text-6xl font-semibold tabular-nums">{count}</p>
      <Button
        className="h-16 w-48 text-lg"
        disabled={observing}
        icon={HandTapIcon}
        onClick={() => send({ type: 'increment' })}
        variant="primary"
      >
        Tap
      </Button>
      <p className="flex items-center gap-1.5 text-sm text-kumo-subtle">
        <UsersThreeIcon aria-hidden size={16} />
        {participantCount(people.filter((tally) => tally.connected).length)}
      </p>
    </>
  );
}

/**
 * `/participate`: one big button, and how many times you've pressed it. With `#observe`, the same
 * page as a viewer, who isn't counted and can't tap. Changing the hash reconnects in the other role
 * (the provider's `key`) without reloading, and the last tally stays up meanwhile.
 */
export function Participate() {
  const observing = useObserving();
  const role = observing ? 'viewer' : 'participant';
  const [people, setPeople] = useState<ReadonlyArray<Tally> | null>(null);
  return (
    <RoomProvider id={ID} key={role} role={role} room={ROOM}>
      <TallyListener onPeople={setPeople} />
      {people ? (
        <main className="flex h-dvh flex-col">
          <PhoneHeader lurking={observing} />
          <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
            <TapCounter observing={observing} people={people} />
          </div>
        </main>
      ) : (
        <PageLoading />
      )}
    </RoomProvider>
  );
}
