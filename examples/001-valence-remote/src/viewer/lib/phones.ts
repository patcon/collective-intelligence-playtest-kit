import type { RoomActivity, RoomBaseline, RoomMessage, RoomValence } from '../../room/protocol.ts';
import type { Activity } from '../../ValenceRemote/lib/activity.ts';
import type { BaselineStatus } from '../../ValenceRemote/lib/baselines.ts';

/** How far back messages count towards a phone's rate. */
export const RATE_WINDOW_MS = 1000;

/** One connected phone, as the viewer has heard it. `recent` holds when its valences arrived, on the viewer's own clock (ms). */
export interface PhoneRow {
  id: string;
  v: number | null;
  /** The last valence that wasn't null, until the phone goes back to the start screen. */
  lastV: number | null;
  /** Null until the phone says. */
  activity: Activity | null;
  /** Which of its ends are calibrated; null until the phone says. */
  baseline: BaselineStatus | null;
  recent: Array<number>;
}

export type Phones = Record<string, PhoneRow>;

function withMessage(row: PhoneRow, v: number | null, now: number): PhoneRow {
  const recent = row.recent.filter((t) => t > now - RATE_WINDOW_MS);
  return { ...row, lastV: v ?? row.lastV, recent: [...recent, now], v };
}

function emptyRow(id: string): PhoneRow {
  return { activity: null, baseline: null, id, lastV: null, recent: [], v: null };
}

/** A phone's row after a message about it arrives at `now`. */
function rowAfter(row: PhoneRow, msg: RoomValence | RoomActivity | RoomBaseline, now: number): PhoneRow {
  if (msg.type === 'activity') {
    // A phone back at the start screen has no valence, whatever it last sent.
    const arrived = msg.activity === 'arrived';
    const v = arrived ? null : row.v;
    const lastV = arrived ? null : row.lastV;
    return { ...row, activity: msg.activity, lastV, v };
  }
  if (msg.type === 'baseline') {
    return { ...row, baseline: { high: msg.high, low: msg.low } };
  }
  return withMessage(row, msg.v, now);
}

/** The phones after a room message arrives at `now`. */
export function applyMessage(phones: Phones, msg: RoomMessage, now: number) {
  if (msg.type === 'left') {
    const { [msg.id]: _gone, ...rest } = phones;
    return rest;
  }
  if (msg.type === 'joined') {
    return msg.role === 'phone' && !phones[msg.id] ? { ...phones, [msg.id]: emptyRow(msg.id) } : phones;
  }
  if (!('id' in msg)) {
    return phones;
  }
  return { ...phones, [msg.id]: rowAfter(phones[msg.id] ?? emptyRow(msg.id), msg, now) };
}

/** Messages per second from a phone, over the last RATE_WINDOW_MS. */
export function rateOf(row: PhoneRow, now: number): number {
  return (row.recent.filter((t) => t > now - RATE_WINDOW_MS).length * 1000) / RATE_WINDOW_MS;
}

