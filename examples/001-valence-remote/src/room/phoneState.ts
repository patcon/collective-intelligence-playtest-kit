import { isActivity } from '../ValenceRemote/lib/activity.ts';
import type { Activity } from '../ValenceRemote/lib/activity.ts';
import type { BaselineStatus } from '../ValenceRemote/lib/baselines.ts';
import type { PhoneMessage, RoomMessage } from './protocol.ts';

/**
 * What the room remembers about one phone, on its connection: what it last said, so a viewer that
 * joins later hears it too. Null fields: the phone hasn't said yet.
 */
export interface PhoneState {
  activity: Activity | null;
  /** Its last valence, and when the room got it (ms epoch). */
  valence: { v: number | null; t: number } | null;
  baseline: BaselineStatus | null;
}

export const NO_PHONE_STATE: PhoneState = { activity: null, baseline: null, valence: null };

function isValence(value: unknown): value is PhoneState['valence'] {
  return (
    value === null ||
    (typeof value === 'object' &&
      'v' in value &&
      (value.v === null || typeof value.v === 'number') &&
      't' in value &&
      typeof value.t === 'number')
  );
}

function isBaselineStatus(value: unknown): value is BaselineStatus {
  return (
    typeof value === 'object' &&
    value !== null &&
    'high' in value &&
    typeof value.high === 'boolean' &&
    'low' in value &&
    typeof value.low === 'boolean'
  );
}

/** A phone's state as read back from its connection, which may predate this shape: anything else is none. */
export function phoneStateOf(value: unknown): PhoneState {
  if (typeof value !== 'object' || value === null) {
    return NO_PHONE_STATE;
  }
  const activity = 'activity' in value && isActivity(value.activity) ? value.activity : null;
  const valence = 'valence' in value && isValence(value.valence) ? value.valence : null;
  const baseline = 'baseline' in value && isBaselineStatus(value.baseline) ? value.baseline : null;
  return { activity, baseline, valence };
}

/** The phone's state after it sends `msg`, which the room got at `now`. */
export function withPhoneMessage(state: PhoneState, msg: PhoneMessage, now: number): PhoneState {
  if (msg.type === 'activity') {
    return { ...state, activity: msg.activity };
  }
  if (msg.type === 'baseline') {
    return { ...state, baseline: { high: msg.high, low: msg.low } };
  }
  return { ...state, valence: { t: now, v: msg.v } };
}

/**
 * What a viewer joining now needs to hear about a phone already here: that it joined, then its baseline
 * status, last valence and activity, as if passed on live. Activity comes last so `arrived` clears the
 * valence, as it does live.
 */
export function catchUpOn(id: string, { activity, baseline, valence }: PhoneState): Array<RoomMessage> {
  const messages: Array<RoomMessage> = [{ id, role: 'phone', type: 'joined' }];
  if (baseline) {
    messages.push({ ...baseline, id, type: 'baseline' });
  }
  if (valence) {
    messages.push({ id, t: valence.t, type: 'valence', v: valence.v });
  }
  if (activity) {
    messages.push({ activity, id, type: 'activity' });
  }
  return messages;
}
