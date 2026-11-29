/**
 * What a phone shows: people arriving, the finale as the room moves on, then the activity. The
 * finale is the phone's own: the room goes straight from Arriving to the activity, and each phone
 * plays the move between them.
 */
export type Stage = 'arriving' | 'finale' | 'activity';

/** The finale: the full chord held for `SUSTAIN_MS`, then faded over `FADE_OUT_S`. */
export const SUSTAIN_MS = 2000;
export const FADE_OUT_S = 7;

/**
 * How long the finale shows before the activity comes in: the hold, and the start of the fade. The
 * rest of the fade rings out under the activity.
 */
export const FINALE_MS = SUSTAIN_MS + 1500;

/** How long the numbers take to fade into the white screen: gone a moment before the activity comes in. */
export const NUMBERS_FADE_MS = FINALE_MS - 500;

/** How long the activity takes to fade in over the blank white screen: just enough to soften the cut. */
export const ACTIVITY_FADE_IN_MS = 300;
