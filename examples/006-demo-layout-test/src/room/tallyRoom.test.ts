import { describe, expect, it } from 'vitest';
import { INITIAL_TALLY, reduce } from './tallyRoom.ts';
import type { TallyEvent, TallyState } from './tallyRoom.ts';

function run(...events: Array<TallyEvent>): TallyState {
  return events.reduce(reduce, INITIAL_TALLY);
}

describe('reduce', () => {
  it('counts each person’s taps separately', () => {
    const state = run({ id: 'a', type: 'join' }, { id: 'b', type: 'join' }, { id: 'a', type: 'increment' }, { id: 'a', type: 'increment' });
    expect(state.people.map((t) => [t.id, t.count])).toEqual([
      ['a', 2],
      ['b', 0],
    ]);
  });

  it('forgets someone who leaves without tapping', () => {
    expect(run({ id: 'a', type: 'join' }, { id: 'a', type: 'leave' }).people).toEqual([]);
  });

  it('keeps the taps of someone who left, and their count when they come back', () => {
    const state = run({ id: 'a', type: 'join' }, { id: 'a', type: 'increment' }, { id: 'a', type: 'leave' });
    expect(state.people).toEqual([{ connected: false, count: 1, id: 'a' }]);
    expect(reduce(state, { id: 'a', type: 'join' }).people).toEqual([{ connected: true, count: 1, id: 'a' }]);
  });

  it('zeroes everyone on reset, and drops anyone no longer here', () => {
    const state = run(
      { id: 'a', type: 'join' },
      { id: 'b', type: 'join' },
      { id: 'a', type: 'increment' },
      { id: 'b', type: 'increment' },
      { id: 'b', type: 'leave' },
      { type: 'reset' },
    );
    expect(state.people).toEqual([{ connected: true, count: 0, id: 'a' }]);
  });

  it('ignores taps from someone who never joined', () => {
    expect(run({ id: 'ghost', type: 'increment' }).people).toEqual([]);
  });

  it('starts on the particles presentation, for this demo', () => {
    expect(INITIAL_TALLY.presentation).toBe('particles');
  });

  it('sets the presentation mode, leaving everyone’s taps alone', () => {
    const state = run({ id: 'a', type: 'join' }, { id: 'a', type: 'increment' }, { mode: 'text-wayfinding', type: 'presentation' });
    expect(state.presentation).toBe('text-wayfinding');
    expect(state.people).toEqual([{ connected: true, count: 1, id: 'a' }]);
  });

  it('keeps the presentation mode through taps, leaving and reset', () => {
    const state = run(
      { mode: 'participant-readonly', type: 'presentation' },
      { id: 'a', type: 'join' },
      { id: 'a', type: 'increment' },
      { id: 'a', type: 'leave' },
      { type: 'reset' },
    );
    expect(state.presentation).toBe('participant-readonly');
  });
});
