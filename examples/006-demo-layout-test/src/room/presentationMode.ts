/**
 * What `/present`, the room's shared screen, shows: the activity's name, so people know where they
 * are; a participant's screen, read-only; or the activity's own view (here, the tap counter's particles).
 */
export const PRESENTATION_MODES = ['text-wayfinding', 'participant-readonly', 'particles'] as const;

export type PresentationMode = (typeof PRESENTATION_MODES)[number];

/** What a presentation shows when it isn't told otherwise. */
export const DEFAULT_PRESENTATION_MODE: PresentationMode = 'text-wayfinding';

export function isPresentationMode(value: unknown): value is PresentationMode {
  return PRESENTATION_MODES.some((mode) => mode === value);
}
