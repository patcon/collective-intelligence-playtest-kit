import type { Tally } from '../../room/protocol.ts';

/**
 * What happened to one person's particle between two tallies: shown in place (already here when the
 * screen first heard from the room), brought in from an edge, pulsed for tapping, or sent off.
 */
export interface ParticleEvent {
  type: 'appear' | 'arrive' | 'pulse' | 'depart';
  id: string;
}

/** Each connected person's count, by id: who has a particle. */
function connectedCounts(people: ReadonlyArray<Tally>): Map<string, number> {
  return new Map(people.flatMap((tally) => (tally.connected ? [[tally.id, tally.count] as const] : [])));
}

function changeFor(id: string, count: number, before: Map<string, number>): ParticleEvent | null {
  const previous = before.get(id);
  if (previous === undefined) {
    return { id, type: 'arrive' };
  }
  // Up by any amount is one pulse: taps between two messages arrive together. Down is a reset, not a tap.
  return count > previous ? { id, type: 'pulse' } : null;
}

/**
 * The particle events that take the screen from `prev` to `next`, two tallies as the room sent them.
 * `prev` is null for the first, where everyone already here appears in place, so a reload doesn't
 * look like a crowd arriving.
 */
export function diffPeople(prev: ReadonlyArray<Tally> | null, next: ReadonlyArray<Tally>): Array<ParticleEvent> {
  const after = connectedCounts(next);
  if (prev === null) {
    return [...after.keys()].map((id) => ({ id, type: 'appear' }));
  }
  const before = connectedCounts(prev);
  const changes = [...after].flatMap(([id, count]) => changeFor(id, count, before) ?? []);
  const departures = [...before.keys()].flatMap((id): Array<ParticleEvent> => (after.has(id) ? [] : [{ id, type: 'depart' }]));
  return [...changes, ...departures];
}
