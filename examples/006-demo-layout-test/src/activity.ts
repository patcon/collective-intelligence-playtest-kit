/**
 * What the room is doing, as its shared screen names it. Deliberately small: a field is added once
 * something reads it.
 */
export interface Activity {
  /** Shown large in the `text-wayfinding` presentation mode. */
  name: string;
}

export const ACTIVITY: Activity = { name: 'Tap counter' };
