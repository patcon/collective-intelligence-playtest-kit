// From `/server`, which has nothing that needs a browser, since the Worker reads messages with this too.
import { parseJsonObject } from '@playtest-kit/common/server';
import type { Tally } from './tallyRoom.ts';

export type { Tally } from './tallyRoom.ts';

/** The room's Agent class, as the Worker exports it and clients name it. */
export const AGENT = 'TallyRoom';

/** The one room everyone joins. */
export const ROOM = 'demo';

/**
 * A phone tapping; the emcee's page watching (and resetting) everyone's taps; or a viewer, a
 * participant's page that only looks (the emcee's hidden preview): not counted, and can't tap.
 */
export type Role = 'participant' | 'host' | 'viewer';

export function isRole(value: unknown): value is Role {
  return value === 'participant' || value === 'host' || value === 'viewer';
}

/**
 * On `/participate`, this hash opens the page as a viewer rather than a participant, and `JOIN_HASH`
 * as a participant again. A hash, not a query, so switching between them doesn't reload the page.
 */
export const OBSERVE_HASH = '#observe';
export const JOIN_HASH = '#join';

/** What a client sends: a participant taps; the host resets. The room ignores the other role's. */
export type ClientMessage = { type: 'increment' } | { type: 'reset' };

/** The room → everyone, on joining and after every change. */
export interface ToClient {
  type: 'tally';
  people: ReadonlyArray<Tally>;
}

/** The id prefix of simulated participants, so the emcee can tell them from people. */
const SIM_PREFIX = 'sim-';

export function simId(): string {
  return `${SIM_PREFIX}${crypto.randomUUID()}`;
}

export function isSimId(id: string): boolean {
  return id.startsWith(SIM_PREFIX);
}

export function parseClientMessage(raw: string): ClientMessage | null {
  const msg: { type?: unknown } | null = parseJsonObject(raw);
  return msg?.type === 'increment' || msg?.type === 'reset' ? { type: msg.type } : null;
}

function isTally(value: unknown): value is Tally {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const tally: { id?: unknown; count?: unknown; connected?: unknown } = value;
  return typeof tally.id === 'string' && typeof tally.count === 'number' && typeof tally.connected === 'boolean';
}

export function parseToClient(raw: string): ToClient | null {
  const msg: { type?: unknown; people?: unknown } | null = parseJsonObject(raw);
  if (msg?.type !== 'tally' || !Array.isArray(msg.people) || !msg.people.every(isTally)) {
    return null;
  }
  return { people: msg.people, type: 'tally' };
}
