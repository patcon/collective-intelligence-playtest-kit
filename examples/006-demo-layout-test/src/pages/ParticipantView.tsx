import { Button } from '@cloudflare/kumo';
import { sessionId } from '@playtest-kit/common';
import { HandTapIcon, UsersThreeIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { tallyRoom } from '../room/client.ts';
import { ROOM } from '../room/protocol.ts';
import type { Tally } from '../room/protocol.ts';
import { participantCount } from './participantCount.ts';
import { RoomPhoneHeader } from './PhoneHeader.tsx';

const { RoomProvider, useRoomMessages, useRoomSend } = tallyRoom;

/** Kept per tab, so a reload is the same person, and another tab (or the demo's drawer) is someone else. */
const ID = sessionId('participant');

/** `/participate` on this site: what a participant's QR code opens, wherever their view is shown. */
const PARTICIPATE_URL = new URL('/participate', window.location.origin).href;

/** Hands each tally the room sends up to the view, which keeps it while the connection swaps roles. */
function TallyListener({ onPeople }: { onPeople: (people: ReadonlyArray<Tally>) => void }) {
  useRoomMessages((msg) => onPeople(msg.people));
  return null;
}

function TapCounter({ people, readOnly }: { people: ReadonlyArray<Tally>; readOnly: boolean }) {
  const send = useRoomSend();
  const count = people.find((tally) => tally.id === ID)?.count ?? 0;
  return (
    <>
      <p className="text-6xl font-semibold tabular-nums">{count}</p>
      <Button className="h-16 w-48 text-lg" disabled={readOnly} icon={HandTapIcon} onClick={() => send({ type: 'increment' })} variant="primary">
        Tap
      </Button>
      <p className="flex items-center gap-1.5 text-sm text-kumo-subtle">
        <UsersThreeIcon aria-hidden size={16} />
        {participantCount(people.filter((tally) => tally.connected).length)}
      </p>
    </>
  );
}

export interface ParticipantViewProps {
  /** Only looking on, as a viewer, who isn't counted and can't tap; otherwise a participant like any other. */
  readOnly: boolean;
  /**
   * Shown in an emcee's preview, not a page of its own: it looks the same, but its QR code still opens
   * `/participate` (not the emcee's page it's in), and it leaves out the demo's controls, which belong
   * to the emcee's page.
   */
  inPreview?: boolean;
}

/**
 * A participant's phone: one big button, and how many times you've pressed it, filling what holds it.
 * Its own connection to the room, so it works inside an emcee's page too (their preview). Switching
 * `readOnly` reconnects in the other role (the provider's `key`), and the last tally stays up meanwhile.
 */
export function ParticipantView({ readOnly, inPreview = false }: ParticipantViewProps) {
  const role = readOnly ? 'viewer' : 'participant';
  const [people, setPeople] = useState<ReadonlyArray<Tally> | null>(null);
  return (
    <RoomProvider id={ID} key={role} role={role} room={ROOM}>
      <TallyListener onPeople={setPeople} />
      <div className="relative flex h-full flex-col">
        <RoomPhoneHeader {...(inPreview && { controls: null, shareUrl: PARTICIPATE_URL })} readOnly={readOnly} />
        {people ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
            <TapCounter readOnly={readOnly} people={people} />
          </div>
        ) : (
          // The page's spinner (see `PageLoading`), held to this view rather than the whole page.
          <div aria-label="Loading" className="page-loading" role="status" style={{ position: 'absolute' }} />
        )}
      </div>
    </RoomProvider>
  );
}
