import { arrivalOffsets, arrivedBy, seededRng } from '../simulation/arrivalSchedule.ts';
import type { ArrivalShape } from '../simulation/arrivalSchedule.ts';

/**
 * The emcee's steps, in order: people arriving, then the activity. Moving between them is the
 * phones' to play (the finale; see `src/participant/finale.ts`), so the room has no step for it.
 */
export type Phase = 'arriving' | 'activity';

export const PHASES: ReadonlyArray<Phase> = ['arriving', 'activity'];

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

/** What phones play as the room fills: the THX-style deep note, or the jungle building to a thunderclap. */
export type Sound = 'deepNote' | 'jungle';

export const SOUNDS: ReadonlyArray<Sound> = ['deepNote', 'jungle'];

/**
 * What phones' screens do as the room fills: black to white, or (to go with the jungle) a sky going
 * down through sunset into night, lit by a flash of lightning just before the thunderclap.
 */
export type Visual = 'darkToLight' | 'sundownLightning';

export const VISUALS: ReadonlyArray<Visual> = ['darkToLight', 'sundownLightning'];

/** The whole room. Plain data, so the Agent can keep it with `setState` and it outlasts hibernation. */
export interface RoomState {
  phase: Phase;
  /** How many times the room has moved on from Arriving. Phones play the finale each time it goes up. */
  finales: number;
  /** How many arrivals fill the room, and move it on to the activity by itself. */
  threshold: number;
  /** Connection ids of the phones with `/participate` open. */
  connected: Array<string>;
  /** Connection ids of the phones that tapped Ready. */
  ready: Array<string>;
  source: DataSource;
  /** Whether phones play the sound's opening, quietly, before anyone has arrived; off, they start silent. */
  soundBeforeJoin: boolean;
  sound: Sound;
  visual: Visual;
  /** Whether screens show the count over the threshold; off, they show only the colour. */
  showNumbers: boolean;
  sim: SimRun | null;
}

export type RoomEvent =
  | { type: 'join' | 'ready' | 'leave'; id: string }
  | { type: 'threshold'; threshold: number }
  | { type: 'source'; source: DataSource }
  | { type: 'soundBeforeJoin'; soundBeforeJoin: boolean }
  | { type: 'showNumbers'; showNumbers: boolean }
  | { type: 'sound'; sound: Sound }
  | { type: 'visual'; visual: Visual }
  | { type: 'phase'; phase: Phase }
  | { type: 'resetDemo' }
  | { type: 'simStart'; plan: SimPlan; seed: number; now: number }
  | { type: 'simTick'; now: number }
  | { type: 'simCancel' };

export const INITIAL_ROOM_STATE: RoomState = { connected: [], finales: 0, phase: 'arriving', ready: [], showNumbers: true, sim: null, sound: 'deepNote', soundBeforeJoin: true, source: 'ready', threshold: 20, visual: 'darkToLight' };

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

type LookAndSoundEvent = Extract<RoomEvent, { type: 'sound' | 'soundBeforeJoin' | 'visual' | 'showNumbers' }>;

function isLookAndSoundEvent(event: RoomEvent): event is LookAndSoundEvent {
  return event.type === 'sound' || event.type === 'soundBeforeJoin' || event.type === 'visual' || event.type === 'showNumbers';
}

/** What phones play and show: the sound, sound before the first join, the visual, and the numbers. */
function restyle(state: RoomState, event: LookAndSoundEvent): RoomState {
  switch (event.type) {
    case 'sound':
      return { ...state, sound: event.sound };
    case 'soundBeforeJoin':
      return { ...state, soundBeforeJoin: event.soundBeforeJoin };
    case 'visual':
      return { ...state, visual: event.visual };
    case 'showNumbers':
      return { ...state, showNumbers: event.showNumbers };
  }
}

function run(state: RoomState, event: Exclude<RoomEvent, SimEvent | PhoneEvent>): RoomState {
  if (isLookAndSoundEvent(event)) {
    return restyle(state, event);
  }
  switch (event.type) {
    case 'source':
      return { ...state, source: event.source };
    case 'threshold':
      return { ...state, threshold: event.threshold };
    case 'phase':
      if (event.phase === state.phase) {
        return state;
      }
      return event.phase === 'activity' ? movedOn(state) : { ...state, phase: event.phase };
    case 'resetDemo':
      return { ...state, phase: 'arriving', sim: null };
  }
}

/** The room moved on from Arriving to the activity, by itself or by the emcee: one more finale. */
function movedOn(state: RoomState): RoomState {
  return { ...state, finales: state.finales + 1, phase: 'activity' };
}

/**
 * The room after `event`. A full room never stays on Arriving: whatever leaves it there with the
 * count at the threshold (people arriving, the threshold dropping, Back onto a full room) moves it
 * straight on to the activity, so the finale plays, or plays again.
 */
export function reduce(state: RoomState, event: RoomEvent): RoomState {
  const next = isSimEvent(event) ? simulate(state, event) : isPhoneEvent(event) ? phones(state, event) : run(state, event);
  return next.phase === 'arriving' && arrivalCount(next) >= next.threshold ? movedOn(next) : next;
}
