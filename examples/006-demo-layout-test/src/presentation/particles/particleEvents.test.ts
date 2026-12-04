import { describe, expect, it } from 'vitest';
import type { Tally } from '../../room/protocol.ts';
import { diffPeople } from './particleEvents.ts';

function here(id: string, count = 0): Tally {
  return { connected: true, count, id };
}

function gone(id: string, count = 1): Tally {
  return { connected: false, count, id };
}

describe('diffPeople', () => {
  it('shows everyone already here in place on the first message, rather than flying them in', () => {
    expect(diffPeople(null, [here('a'), here('b', 3), gone('c')])).toEqual([
      { id: 'a', type: 'appear' },
      { id: 'b', type: 'appear' },
    ]);
  });

  it('brings in someone who joins', () => {
    expect(diffPeople([here('a')], [here('a'), here('b')])).toEqual([{ id: 'b', type: 'arrive' }]);
  });

  it('brings back someone who left and rejoins', () => {
    expect(diffPeople([gone('a')], [here('a')])).toEqual([{ id: 'a', type: 'arrive' }]);
  });

  it('pulses once for a tap, and once for several taps between messages', () => {
    expect(diffPeople([here('a', 1)], [here('a', 2)])).toEqual([{ id: 'a', type: 'pulse' }]);
    expect(diffPeople([here('a', 1)], [here('a', 4)])).toEqual([{ id: 'a', type: 'pulse' }]);
  });

  it('doesn’t pulse when a reset zeroes the count', () => {
    expect(diffPeople([here('a', 5)], [here('a', 0)])).toEqual([]);
  });

  it('sends off someone who disconnects, and someone dropped altogether', () => {
    expect(diffPeople([here('a', 2), here('b')], [gone('a', 2)])).toEqual([
      { id: 'a', type: 'depart' },
      { id: 'b', type: 'depart' },
    ]);
  });

  it('only brings in someone who arrives already having tapped', () => {
    expect(diffPeople([gone('a', 1)], [here('a', 2)])).toEqual([{ id: 'a', type: 'arrive' }]);
  });

  it('does nothing when nothing changed', () => {
    expect(diffPeople([here('a', 1), gone('b')], [here('a', 1), gone('b')])).toEqual([]);
  });
});
