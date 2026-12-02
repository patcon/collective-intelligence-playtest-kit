/** One person's taps. Sims are people too, told apart by their id (see `isSimId`). */
export interface Tally {
  id: string;
  count: number;
  connected: boolean;
}

export interface TallyState {
  people: ReadonlyArray<Tally>;
}

export type TallyEvent = { type: 'join' | 'leave' | 'increment'; id: string } | { type: 'reset' };

export const INITIAL_TALLY: TallyState = { people: [] };

function update(state: TallyState, id: string, change: (tally: Tally) => Tally): TallyState {
  return { people: state.people.map((tally) => (tally.id === id ? change(tally) : tally)) };
}

function join(state: TallyState, id: string): TallyState {
  return state.people.some((tally) => tally.id === id)
    ? update(state, id, (tally) => ({ ...tally, connected: true }))
    : { people: [...state.people, { connected: true, count: 0, id }] };
}

/** Someone who leaves without tapping is forgotten; anyone else stays, greyed out, until a reset. */
function leave(state: TallyState, id: string): TallyState {
  const tally = state.people.find((t) => t.id === id);
  if (!tally) {
    return state;
  }
  return tally.count === 0
    ? { people: state.people.filter((t) => t.id !== id) }
    : update(state, id, (t) => ({ ...t, connected: false }));
}

/** The room's whole logic: what each event does to the tallies. */
export function reduce(state: TallyState, event: TallyEvent): TallyState {
  switch (event.type) {
    case 'join':
      return join(state, event.id);
    case 'leave':
      return leave(state, event.id);
    case 'increment':
      return update(state, event.id, (tally) => ({ ...tally, count: tally.count + 1 }));
    case 'reset':
      return { people: state.people.filter((t) => t.connected).map((t) => ({ ...t, count: 0 })) };
  }
}
