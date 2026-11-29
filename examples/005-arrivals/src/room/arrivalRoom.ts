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

/** Which phones the count includes: every one with the page open, or only those that tapped Ready. */
export type DataSource = 'connected' | 'ready';

export const DATA_SOURCES: ReadonlyArray<DataSource> = ['connected', 'ready'];

/** The whole room. Plain data, so the Agent can keep it with `setState` and it outlasts hibernation. */
export interface RoomState {
  phase: Phase;
  /** How many arrivals fill the room, and move it on to `arrived` by itself. */
  threshold: number;
  /** Connection ids of the phones with `/participate` open. */
  connected: Array<string>;
  /** Connection ids of the phones that tapped Ready. */
  ready: Array<string>;
  source: DataSource;
  sim: SimRun | null;
}

export type RoomEvent =
  | { type: 'join' | 'ready' | 'leave'; id: string }
  | { type: 'threshold'; threshold: number }
  | { type: 'source'; source: DataSource }
  | { type: 'next' | 'back' | 'resetDemo' }
  | { type: 'simStart'; plan: SimPlan; seed: number; now: number }
  | { type: 'simTick'; now: number }
  | { type: 'simCancel' };

export const INITIAL_ROOM_STATE: RoomState = { connected: [], phase: 'arriving', ready: [], sim: null, source: 'ready', threshold: 20 };

/** Everyone who's arrived: the phones the data source counts, and simulated people. */
export function arrivalCount(state: RoomState): number {
  return state[state.source].length + (state.sim?.arrived ?? 0);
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

type SimEvent = Extract<RoomEvent, { type: 'simStart' | 'simTick' | 'simCancel' }>;
type PhoneEvent = Extract<RoomEvent, { type: 'join' | 'ready' | 'leave' }>;

function isSimEvent(event: RoomEvent): event is SimEvent {
  return event.type === 'simStart' || event.type === 'simTick' || event.type === 'simCancel';
}

function isPhoneEvent(event: RoomEvent): event is PhoneEvent {
  return event.type === 'join' || event.type === 'ready' || event.type === 'leave';
}

function adding(ids: Array<string>, id: string): Array<string> {
  return ids.includes(id) ? ids : [...ids, id];
}

function removing(ids: Array<string>, id: string): Array<string> {
  return ids.includes(id) ? ids.filter((other) => other !== id) : ids;
}

/** Keeps `state` itself when nothing changed, so the room doesn't resend the same count. */
function withPhones(state: RoomState, connected: Array<string>, ready: Array<string>): RoomState {
  return connected === state.connected && ready === state.ready ? state : { ...state, connected, ready };
}

function phones(state: RoomState, { type, id }: PhoneEvent): RoomState {
  switch (type) {
    case 'join':
      return withPhones(state, adding(state.connected, id), state.ready);
    case 'ready':
      return withPhones(state, adding(state.connected, id), adding(state.ready, id));
    case 'leave':
      return withPhones(state, removing(state.connected, id), removing(state.ready, id));
  }
}

function simulate(state: RoomState, event: SimEvent): RoomState {
  switch (event.type) {
    case 'simStart':
      return tick({ ...state, sim: { ...event.plan, arrived: 0, seed: event.seed, startedAt: event.now } }, event.now);
    case 'simTick':
      return tick(state, event.now);
    case 'simCancel':
      return state.sim ? { ...state, sim: null } : state;
  }
}

function run(state: RoomState, event: Exclude<RoomEvent, SimEvent | PhoneEvent>): RoomState {
  switch (event.type) {
    case 'source':
      return { ...state, source: event.source };
    case 'threshold':
      return { ...state, threshold: event.threshold };
    case 'next':
    case 'back':
      return { ...state, phase: step(state.phase, event.type === 'next' ? 1 : -1) };
    case 'resetDemo':
      return { ...state, phase: 'arriving', sim: null };
  }
}

/**
 * The room after `event`. While people are arriving, the change that first brings the count up to
 * the threshold moves the room on to `arrived`. Only that crossing does, so Back onto a full room
 * stays put until the emcee moves on.
 */
export function reduce(state: RoomState, event: RoomEvent): RoomState {
  const next = isSimEvent(event) ? simulate(state, event) : isPhoneEvent(event) ? phones(state, event) : run(state, event);
  const crossed = arrivalCount(state) < state.threshold && arrivalCount(next) >= next.threshold;
  return next.phase === 'arriving' && state.phase === 'arriving' && crossed ? { ...next, phase: 'arrived' } : next;
}
