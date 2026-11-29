import { arrivalOffsets, arrivedBy, seededRng } from '../simulation/arrivalSchedule.ts';
import type { ArrivalShape } from '../simulation/arrivalSchedule.ts';

/** The emcee's steps, in order: people arriving, everyone here (the canvas's finale), then the activity. */
export type Phase = 'arriving' | 'arrived' | 'activity';

export const PHASES: ReadonlyArray<Phase> = ['arriving', 'arrived', 'activity'];

/** The finale: the full chord held for `SUSTAIN_MS`, then faded over `FADE_OUT_S`. */
export const SUSTAIN_MS = 2000;
export const FADE_OUT_S = 7;

/**
 * How long `arrived` lasts before the room moves on to the activity by itself: the hold, and the
 * start of the fade. The rest of the fade rings out under the activity as it comes in.
 */
export const ARRIVED_MS = SUSTAIN_MS + 1500;

/** How long the numbers take to fade into the white screen: gone a moment before the activity comes in. */
export const NUMBERS_FADE_MS = ARRIVED_MS - 500;

/** How long the activity takes to fade in over the blank white screen: just enough to soften the cut. */
export const ACTIVITY_FADE_IN_MS = 300;

/** What the host asks the simulation for: this many people, over this long, in this shape. */
export interface SimPlan {
  people: number;
  durationMs: number;
  shape: ArrivalShape;
}

/** A simulation under way: its plan, the seed and start that fix each arrival's time, and how many are in so far. */
export interface SimRun extends SimPlan {
  seed: number;
  startedAt: number;
  arrived: number;
}

/** The whole room. Plain data, so the Agent can keep it with `setState` and it outlasts hibernation. */
export interface RoomState {
  phase: Phase;
  /** How many arrivals fill the room, and move it on to `arrived` by itself. */
  threshold: number;
  /** Connection ids of the phones past the start screen. */
  present: Array<string>;
  sim: SimRun | null;
}

export type RoomEvent =
  | { type: 'ready' | 'leave'; id: string }
  | { type: 'threshold'; threshold: number }
  | { type: 'next' | 'back' | 'restart' }
  | { type: 'simStart'; plan: SimPlan; seed: number; now: number }
  | { type: 'simTick'; now: number }
  | { type: 'simReset' };

export const INITIAL_ROOM_STATE: RoomState = { phase: 'arriving', present: [], sim: null, threshold: 20 };

/** Everyone who's arrived: phones that tapped in, and simulated people. */
export function arrivalCount(state: RoomState): number {
  return state.present.length + (state.sim?.arrived ?? 0);
}

/** The ms offsets of a run's arrivals from its start, earliest first. */
export function simOffsets(sim: SimRun): Array<number> {
  return arrivalOffsets(sim.people, sim.durationMs, sim.shape, seededRng(sim.seed));
}

function tick(state: RoomState, now: number): RoomState {
  if (!state.sim) {
    return state;
  }
  const arrived = arrivedBy(simOffsets(state.sim), now - state.sim.startedAt);
  return arrived === state.sim.arrived ? state : { ...state, sim: { ...state.sim, arrived } };
}

function step(phase: Phase, by: 1 | -1): Phase {
  const index = Math.max(0, Math.min(PHASES.length - 1, PHASES.indexOf(phase) + by));
  return PHASES[index] ?? phase;
}

type SimEvent = Extract<RoomEvent, { type: 'simStart' | 'simTick' | 'simReset' }>;

function isSimEvent(event: RoomEvent): event is SimEvent {
  return event.type === 'simStart' || event.type === 'simTick' || event.type === 'simReset';
}

function simulate(state: RoomState, event: SimEvent): RoomState {
  switch (event.type) {
    case 'simStart':
      return tick({ ...state, sim: { ...event.plan, arrived: 0, seed: event.seed, startedAt: event.now } }, event.now);
    case 'simTick':
      return tick(state, event.now);
    case 'simReset':
      return state.sim ? { ...state, sim: null } : state;
  }
}

function run(state: RoomState, event: Exclude<RoomEvent, SimEvent>): RoomState {
  switch (event.type) {
    case 'ready':
      return state.present.includes(event.id) ? state : { ...state, present: [...state.present, event.id] };
    case 'leave':
      return state.present.includes(event.id) ? { ...state, present: state.present.filter((id) => id !== event.id) } : state;
    case 'threshold':
      return { ...state, threshold: event.threshold };
    case 'next':
    case 'back':
      return { ...state, phase: step(state.phase, event.type === 'next' ? 1 : -1) };
    case 'restart':
      return { ...state, phase: 'arriving' };
  }
}

/**
 * The room after `event`. While people are arriving, the change that first brings the count up to
 * the threshold moves the room on to `arrived`. Only that crossing does, so Back or Restart onto a
 * full room stays put until the emcee moves on.
 */
export function reduce(state: RoomState, event: RoomEvent): RoomState {
  const next = isSimEvent(event) ? simulate(state, event) : run(state, event);
  const crossed = arrivalCount(state) < state.threshold && arrivalCount(next) >= next.threshold;
  return next.phase === 'arriving' && state.phase === 'arriving' && crossed ? { ...next, phase: 'arrived' } : next;
}
