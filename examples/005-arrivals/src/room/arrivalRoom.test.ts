import { describe, expect, it } from 'vitest';
import { arrivalCount, INITIAL_ROOM_STATE, reduce, simOffsets } from './arrivalRoom.ts';
import type { RoomEvent, RoomState } from './arrivalRoom.ts';

function run(events: ReadonlyArray<RoomEvent>, from: RoomState = INITIAL_ROOM_STATE): RoomState {
  return events.reduce(reduce, from);
}

const ready = (id: string): RoomEvent => ({ id, type: 'ready' });
const plan = { durationMs: 10_000, people: 5, shape: 'steady' } as const;

describe('reduce', () => {
  it('counts each phone once, until it leaves', () => {
    const state = run([ready('a'), ready('a'), ready('b'), { id: 'a', type: 'leave' }]);
    expect(state.ready).toEqual(['b']);
    expect(state.connected).toEqual(['b']);
  });

  it('steps through the phases with next and back, stopping at either end', () => {
    expect(run([{ type: 'back' }]).phase).toBe('arriving');
    expect(run([{ type: 'next' }, { type: 'next' }, { type: 'next' }]).phase).toBe('activity');
    expect(run([{ type: 'next' }, { type: 'next' }, { type: 'back' }]).phase).toBe('arrived');
  });

  it('goes back to arriving on reset demo, with the simulation cancelled and phones still counted', () => {
    const state = run([ready('a'), { now: 0, plan, seed: 1, type: 'simStart' }, { type: 'next' }, { type: 'next' }, { type: 'resetDemo' }]);
    expect(state.phase).toBe('arriving');
    expect(state.sim).toBeNull();
    expect(arrivalCount(state)).toBe(1);
  });

  it('counts connected phones or only ready ones, by the data source', () => {
    const joined = run([{ id: 'a', type: 'join' }, { id: 'b', type: 'join' }, ready('b')]);
    expect(arrivalCount(joined)).toBe(1);
    expect(arrivalCount(reduce(joined, { source: 'connected', type: 'source' }))).toBe(2);
  });

  it('moves on to arrived when arrivals reach the threshold', () => {
    const state = run([{ threshold: 2, type: 'threshold' }, ready('a'), ready('b')]);
    expect(state.phase).toBe('arrived');
  });

  it('moves on to arrived when the threshold drops to the count', () => {
    const state = run([ready('a'), ready('b'), { threshold: 2, type: 'threshold' }]);
    expect(state.phase).toBe('arrived');
  });

  it('stays arriving after back onto a full room, until the emcee moves on', () => {
    const full = run([{ threshold: 1, type: 'threshold' }, ready('a')]);
    const state = run([{ type: 'back' }, ready('b')], full);
    expect(state.phase).toBe('arriving');
  });

  it('only moves on by itself from arriving', () => {
    const state = run([{ threshold: 1, type: 'threshold' }, { type: 'next' }, { type: 'next' }, ready('a')]);
    expect(state.phase).toBe('activity');
  });
});

describe('simulation', () => {
  it('counts simulated people in as their time comes, alongside phones', () => {
    const started = run([ready('phone'), { now: 1000, plan, seed: 1, type: 'simStart' }]);
    const sim = started.sim;
    const offsets = sim ? simOffsets(sim) : [];
    const third = offsets[2] ?? 0;
    const state = reduce(started, { now: 1000 + third, type: 'simTick' });
    expect(arrivalCount(state)).toBe(1 + 3);
  });

  it('has everyone in once the window is over, and moves on at the threshold', () => {
    const state = run([
      { threshold: 5, type: 'threshold' },
      { now: 0, plan, seed: 1, type: 'simStart' },
      { now: plan.durationMs, type: 'simTick' },
    ]);
    expect(state.sim?.arrived).toBe(5);
    expect(state.phase).toBe('arrived');
  });

  it('clears simulated people on cancel, leaving phones and the phase alone', () => {
    const state = run([ready('phone'), { now: 0, plan, seed: 1, type: 'simStart' }, { now: 20_000, type: 'simTick' }, { type: 'simCancel' }]);
    expect(state.sim).toBeNull();
    expect(arrivalCount(state)).toBe(1);
  });
});
