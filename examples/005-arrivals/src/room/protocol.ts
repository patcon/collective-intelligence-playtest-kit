// From `/server`, which has nothing that needs a browser, since the Worker reads messages with this too.
import { parseJsonObject } from '@playtest-kit/common/server';
import { isArrivalShape } from '../simulation/arrivalSchedule.ts';
import { DATA_SOURCES, PHASES, SOUNDS, VISUALS } from './arrivalRoom.ts';
import type { DataSource, Phase, SimPlan, SimRun, Sound, Visual } from './arrivalRoom.ts';

export type { DataSource, Phase, SimPlan, SimRun, Sound, Visual } from './arrivalRoom.ts';

/** The room's Agent class, as the Worker exports it and clients name it. */
export const AGENT = 'ArrivalRoom';

/**
 * Who a connection is: a phone arriving, the demo page running the room, or the presentation view
 * (`/present`), which sees what phones see but isn't counted and can't send anything.
 */
export type Role = 'participant' | 'host' | 'viewer';

export const LIMITS = {
  durationS: { max: 600, min: 1 },
  people: { max: 1000, min: 1 },
  threshold: { max: 1000, min: 1 },
} as const;

/** A participant → the room: past the start screen, so count me in. */
export type ParticipantMessage = { type: 'ready' };

/** The host → the room: the emcee's steps and settings, the simulation, and resetting the whole demo. */
export type HostMessage =
  | { type: 'resetDemo' | 'simCancel' }
  | { type: 'phase'; phase: Phase }
  | { type: 'threshold'; threshold: number }
  | { type: 'source'; source: DataSource }
  | { type: 'soundBeforeJoin'; soundBeforeJoin: boolean }
  | { type: 'sound'; sound: Sound }
  | { type: 'visual'; visual: Visual }
  | { type: 'simStart'; plan: SimPlan };

/** The room → each participant, on joining and after every change. */
export interface ToParticipant {
  type: 'view';
  phase: Phase;
  count: number;
  threshold: number;
  /** How many times the room has moved on from Arriving: the phone plays the finale each time it goes up. */
  finales: number;
  soundBeforeJoin: boolean;
  sound: Sound;
  visual: Visual;
}

/** What the host sees of the room. */
export interface RoomSnapshot {
  phase: Phase;
  threshold: number;
  source: DataSource;
  soundBeforeJoin: boolean;
  sound: Sound;
  visual: Visual;
  /** Phones with `/participate` open. */
  connected: number;
  /** Phones that tapped Ready. */
  ready: number;
  sim: SimRun | null;
}

/** The room → the host, on joining and after every change. */
export interface ToHost {
  type: 'snapshot';
  snapshot: RoomSnapshot;
}

export function isRole(value: unknown): value is Role {
  return value === 'participant' || value === 'host' || value === 'viewer';
}

const PHASE_SET: ReadonlySet<unknown> = new Set<Phase>(PHASES);

function isPhase(value: unknown): value is Phase {
  return PHASE_SET.has(value);
}

const SOURCE_SET: ReadonlySet<unknown> = new Set<DataSource>(DATA_SOURCES);

export function isDataSource(value: unknown): value is DataSource {
  return SOURCE_SET.has(value);
}

const SOUND_SET: ReadonlySet<unknown> = new Set<Sound>(SOUNDS);

export function isSound(value: unknown): value is Sound {
  return SOUND_SET.has(value);
}

const VISUAL_SET: ReadonlySet<unknown> = new Set<Visual>(VISUALS);

export function isVisual(value: unknown): value is Visual {
  return VISUAL_SET.has(value);
}

function isWholeIn(value: unknown, { min, max }: { min: number; max: number }): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function isCount(value: unknown): value is number {
  return isWholeIn(value, { max: Number.MAX_SAFE_INTEGER, min: 0 });
}

/** The fields a message might carry, before they're checked. */
interface RawMessage {
  type?: unknown;
  threshold?: unknown;
  plan?: unknown;
  phase?: unknown;
  count?: unknown;
  finales?: unknown;
  soundBeforeJoin?: unknown;
  sound?: unknown;
  visual?: unknown;
  snapshot?: unknown;
  source?: unknown;
}

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

const DURATION_MS = { max: LIMITS.durationS.max * 1000, min: LIMITS.durationS.min * 1000 };

function isSimPlan(value: unknown): value is SimPlan {
  return (
    isObject(value) &&
    'people' in value &&
    isWholeIn(value.people, LIMITS.people) &&
    'durationMs' in value &&
    isWholeIn(value.durationMs, DURATION_MS) &&
    'shape' in value &&
    isArrivalShape(value.shape)
  );
}

function isSimRun(value: unknown): value is SimRun {
  return (
    isSimPlan(value) &&
    'seed' in value &&
    typeof value.seed === 'number' &&
    'startedAt' in value &&
    typeof value.startedAt === 'number' &&
    'arrived' in value &&
    isCount(value.arrived)
  );
}

function hasPhones(value: unknown): value is Pick<RoomSnapshot, 'source' | 'connected' | 'ready'> {
  return (
    isObject(value) &&
    'source' in value &&
    isDataSource(value.source) &&
    'connected' in value &&
    isCount(value.connected) &&
    'ready' in value &&
    isCount(value.ready)
  );
}

function hasLookAndSound(value: unknown): value is Pick<RoomSnapshot, 'sound' | 'soundBeforeJoin' | 'visual'> {
  return (
    isObject(value) &&
    'soundBeforeJoin' in value &&
    typeof value.soundBeforeJoin === 'boolean' &&
    'sound' in value &&
    isSound(value.sound) &&
    'visual' in value &&
    isVisual(value.visual)
  );
}

function isRoomSnapshot(value: unknown): value is RoomSnapshot {
  return (
    hasPhones(value) &&
    hasLookAndSound(value) &&
    'phase' in value &&
    isPhase(value.phase) &&
    'threshold' in value &&
    isCount(value.threshold) &&
    'sim' in value &&
    (value.sim === null || isSimRun(value.sim))
  );
}

/** Just a plan's own fields, so nothing else a message carried goes into the room's state. */
function planOf({ people, durationMs, shape }: SimPlan): SimPlan {
  return { durationMs, people, shape };
}

type Command = 'resetDemo' | 'simCancel';
const COMMANDS: ReadonlySet<unknown> = new Set<Command>(['resetDemo', 'simCancel']);

function isCommand(value: unknown): value is Command {
  return COMMANDS.has(value);
}

/** A participant's message from raw socket text, or null if it isn't one. */
export function parseParticipantMessage(raw: string): ParticipantMessage | null {
  const { type }: RawMessage = parseJsonObject(raw) ?? {};
  return type === 'ready' ? { type: 'ready' } : null;
}

/** One of the emcee's look and sound settings (the sound, sound before the first join, the visual), or null if `msg` isn't a valid one. */
function parseLookAndSound(msg: RawMessage): HostMessage | null {
  if (msg.type === 'sound') {
    return isSound(msg.sound) ? { sound: msg.sound, type: 'sound' } : null;
  }
  if (msg.type === 'visual') {
    return isVisual(msg.visual) ? { type: 'visual', visual: msg.visual } : null;
  }
  return msg.type === 'soundBeforeJoin' && typeof msg.soundBeforeJoin === 'boolean' ? { soundBeforeJoin: msg.soundBeforeJoin, type: 'soundBeforeJoin' } : null;
}

/** One of the emcee's settings (the phase, the threshold, the count source, or a look or sound setting), or null if `msg` isn't a valid one. */
function parseSetting(msg: RawMessage): HostMessage | null {
  if (msg.type === 'sound' || msg.type === 'soundBeforeJoin' || msg.type === 'visual') {
    return parseLookAndSound(msg);
  }
  if (msg.type === 'phase') {
    return isPhase(msg.phase) ? { phase: msg.phase, type: 'phase' } : null;
  }
  if (msg.type === 'threshold') {
    return isWholeIn(msg.threshold, LIMITS.threshold) ? { threshold: msg.threshold, type: 'threshold' } : null;
  }
  return msg.type === 'source' && isDataSource(msg.source) ? { source: msg.source, type: 'source' } : null;
}

/** The host's message from raw socket text, or null if it isn't one. */
export function parseHostMessage(raw: string): HostMessage | null {
  const msg: RawMessage = parseJsonObject(raw) ?? {};
  if (isCommand(msg.type)) {
    return { type: msg.type };
  }
  if (msg.type === 'simStart') {
    return isSimPlan(msg.plan) ? { plan: planOf(msg.plan), type: 'simStart' } : null;
  }
  return parseSetting(msg);
}

/** The room's message to a participant, from raw socket text, or null if it isn't one. */
export function parseToParticipant(raw: string): ToParticipant | null {
  const msg: RawMessage = parseJsonObject(raw) ?? {};
  return msg.type === 'view' &&
    isPhase(msg.phase) &&
    isCount(msg.count) &&
    isCount(msg.threshold) &&
    isCount(msg.finales) &&
    typeof msg.soundBeforeJoin === 'boolean' &&
    isSound(msg.sound) &&
    isVisual(msg.visual)
    ? { count: msg.count, finales: msg.finales, phase: msg.phase, sound: msg.sound, soundBeforeJoin: msg.soundBeforeJoin, threshold: msg.threshold, type: 'view', visual: msg.visual }
    : null;
}

/** The room's message to the host, from raw socket text, or null if it isn't one. */
export function parseToHost(raw: string): ToHost | null {
  const msg: RawMessage = parseJsonObject(raw) ?? {};
  return msg.type === 'snapshot' && isRoomSnapshot(msg.snapshot) ? { snapshot: msg.snapshot, type: 'snapshot' } : null;
}
