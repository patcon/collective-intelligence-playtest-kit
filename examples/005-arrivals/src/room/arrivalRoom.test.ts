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

  it('goes to any phase the emcee picks', () => {
    expect(run([{ phase: 'activity', type: 'phase' }]).phase).toBe('activity');
    expect(run([{ phase: 'activity', type: 'phase' }, { phase: 'arriving', type: 'phase' }]).phase).toBe('arriving');
  });

  it('goes back to arriving on reset demo, with the simulation cancelled and phones still counted', () => {
    const state = run([ready('a'), { now: 0, plan, seed: 1, type: 'simStart' }, { phase: 'activity', type: 'phase' }, { type: 'resetDemo' }]);
    expect(state.phase).toBe('arriving');
    expect(state.sim).toBeNull();
    expect(arrivalCount(state)).toBe(1);
  });

  it('has sound before the first join on, until the emcee turns it off', () => {
    expect(INITIAL_ROOM_STATE.soundBeforeJoin).toBe(true);
    expect(reduce(INITIAL_ROOM_STATE, { soundBeforeJoin: false, type: 'soundBeforeJoin' }).soundBeforeJoin).toBe(false);
  });

  it('plays the deep note until the emcee picks another sound', () => {
    expect(INITIAL_ROOM_STATE.sound).toBe('deepNote');
    expect(reduce(INITIAL_ROOM_STATE, { sound: 'jungle', type: 'sound' }).sound).toBe('jungle');
  });

  it('shows the numbers until the emcee hides them', () => {
    expect(INITIAL_ROOM_STATE.showNumbers).toBe(true);
    expect(reduce(INITIAL_ROOM_STATE, { showNumbers: false, type: 'showNumbers' }).showNumbers).toBe(false);
  });

  it('goes dark to light until the emcee picks another visual', () => {
    expect(INITIAL_ROOM_STATE.visual).toBe('darkToLight');
    expect(reduce(INITIAL_ROOM_STATE, { type: 'visual', visual: 'sundownLightning' }).visual).toBe('sundownLightning');
  });

  it('counts connected phones or only ready ones, by the data source', () => {
    const joined = run([{ id: 'a', type: 'join' }, { id: 'b', type: 'join' }, ready('b')]);
    expect(arrivalCount(joined)).toBe(1);
    expect(arrivalCount(reduce(joined, { source: 'connected', type: 'source' }))).toBe(2);
  });

  it('moves on to the activity, with a finale, when arrivals reach the threshold', () => {
    const state = run([{ threshold: 2, type: 'threshold' }, ready('a'), ready('b')]);
    expect(state.phase).toBe('activity');
    expect(state.finales).toBe(1);
  });

  it('moves on to the activity when the threshold drops to the count', () => {
    const state = run([ready('a'), ready('b'), { threshold: 2, type: 'threshold' }]);
    expect(state.phase).toBe('activity');
  });

  it('counts a finale when the emcee moves on early, too', () => {
    expect(run([{ phase: 'activity', type: 'phase' }]).finales).toBe(1);
  });

  it('plays the finale again, rather than staying, after back onto a full room', () => {
    const full = run([{ threshold: 1, type: 'threshold' }, ready('a')]);
    const state = reduce(full, { phase: 'arriving', type: 'phase' });
    expect(state.phase).toBe('activity');
    expect(state.finales).toBe(full.finales + 1);
  });

  it('counts no finale while the room stays on the activity', () => {
    const state = run([{ phase: 'activity', type: 'phase' }, { threshold: 1, type: 'threshold' }, ready('a')]);
    expect(state.phase).toBe('activity');
    expect(state.finales).toBe(1);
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
    expect(state.phase).toBe('activity');
  });

  it('clears simulated people on cancel, leaving phones and the phase alone', () => {
    const state = run([ready('phone'), { now: 0, plan, seed: 1, type: 'simStart' }, { now: 20_000, type: 'simTick' }, { type: 'simCancel' }]);
    expect(state.sim).toBeNull();
    expect(arrivalCount(state)).toBe(1);
  });
});
