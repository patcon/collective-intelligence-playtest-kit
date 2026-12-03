/** An app the landing page links to. `stack` is the name its `alchemy.run.ts` passes to `Stack`. */
export interface ListedApp {
  readonly stack: string;
  readonly title: string;
  readonly blurb: string;
  /** The page its card links to, `/demo` if not given. */
  readonly path?: string;
}

/** Each must be deployed (to the same stage) before the landing page, which reads its URL from Alchemy's state. */
export const APPS: ReadonlyArray<ListedApp> = [
  {
    stack: '001-valence-remote',
    title: '001 · Valence remote',
    blurb: 'Phones as valence remotes: tilt, flip or touch to say how you feel, and watch the room live.',
  },
  {
    stack: '002-matchmaking',
    title: '002 · Matchmaking',
    blurb: 'Each group gets a cue (a colour, an avatar, a birdsong or a buzz), and people find the others who share it.',
  },
  {
    stack: '003-conversation-card-service',
    title: '003 · Conversation card service',
    blurb: 'Draw conversation cards at random from a deck, by card type or a short list, without repeats.',
  },
  {
    stack: '004-quizzes',
    title: '004 · Quizzes',
    blurb: 'A room takes a personality quiz together, and the votes fill in live, one row per person.',
  },
  {
    stack: '005-arrivals',
    title: '005 · Arrivals',
    blurb: 'An immersive, in-person audiovisual experience, from the moment people first open the page: every phone’s light and sound build together as everyone arrives.',
  },
  {
    stack: '006-demo-layout-test',
    title: '006 · Demo layout test',
    // Its own landing page, to pick between its demo shells (`/demo`, `/demo2`) and the rest.
    path: '/',
    blurb: 'A testbed for how demos show the emcee’s and a participant’s phones side by side, with a drawer of demo tools, around a shared tap counter.',
  },
];
