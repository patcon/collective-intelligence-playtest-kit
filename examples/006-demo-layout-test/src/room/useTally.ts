import { useState } from 'react';
import { tallyRoom } from './client.ts';
import type { Tally } from './protocol.ts';

/** Everyone's taps as the room last sent them, or null until it has. */
export function useTally(): ReadonlyArray<Tally> | null {
  const [people, setPeople] = useState<ReadonlyArray<Tally> | null>(null);
  tallyRoom.useRoomMessages((msg) => setPeople(msg.people));
  return people;
}
