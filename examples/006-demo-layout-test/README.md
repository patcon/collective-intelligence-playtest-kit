# 006-demo-layout-test

A testbed for the **demo shell** (`DemoShell` in [`packages/ui/src/demo`](../../packages/ui/src/demo)): how a
`/demo` page shows the emcee's and a participant's phones together, around an app's real `/emcee` and
`/participate` pages. The app is a placeholder, a shared tap counter, so the layout is what's being tried out.
The shell is built with [shadcn/ui](https://ui.shadcn.com) on Base UI (`base-nova` style, vendored into
`packages/ui/src/demo/shadcn`); the app's pages use Kumo, and the shell doesn't know or care.

## Pages

- `/`: a landing page, picking a mobile layout of `/demo` (each also with `?desktop=pull-down-screen` or `?desktop=all-devices`), or `/compare`, with links to the pages on their own.
- `/compare`: both mobile layouts of `/demo` as phones side by side (`DeviceStage.Carousel`), to try them together.
- `/demo?mobile=tabs`, on a phone (narrower than 768px): looks like `/emcee`, with two additions.
  - A thin row of tabs above it: **Emcee**, **Simulator** and **Presentation**, and a `?` button opening the title and description.
  - A **Participant** strip below it, opening `/participate` in a drawer from the bottom. It opens full height
    and drags down by its header to rest at 60% or 30%, with the emcee's page still usable behind it.
  - Every screen stays loaded while another shows, so the drawer is the same participant each time.
- `/demo?mobile=tabs`, on desktop: the title, description, Simulator and Presentation on the left; on the right, a phone
  showing `/emcee` at a real phone's size (390 × 844, shrunk to fit). The switch under it slides the device off
  the window and back as the next: `/participate`, then `/present` on a projection screen (laid out at
  1280 × 720, shrunk to fit), then `/emcee` again. That's the `carousel` desktop layout.
- `/demo?desktop=pull-down-screen`, on desktop: the `pull-down-screen` desktop layout. The switch goes between the two phones only,
  and a tab on the top edge lowers `/present`'s projection screen in from above; the phone shrinks into the
  corner in front of it, and the tab raises it again. Either mobile layout takes it, as does any page with a demo shell.
- `/demo?desktop=all-devices`, on desktop: every device at once, as in a room. `/present`'s screen hangs at the top;
  the emcee's phone stands by it, small and a little in front of its bottom edge; a participant's, bigger and
  nearer, is in the audience at the bottom left. **Switch places** swaps the two phones. Either mobile layout takes it.
- `/demo` (or `/demo?mobile=tool-drawer`), a second take and now the default (`DemoShell`'s `tool-drawer` mobile layout). On a phone: `/emcee` fills the screen with nothing over it.
  Its own header gains the demo's controls (`DemoControls`, shown only because the shell marks its iframe): a `?`
  for the info, and a gear opening the tools in a drawer from the bottom, with tabs
  along its bottom edge, after the drawer in dimensional-reduction-exploration's v6.0. Swiped down, the drawer
  tucks away as a bar along the bottom (still there over the Preview), and swiped down again it hides. It covers
  the page, unless the squeeze toggle in its header is on (off at first): then the page makes room for it. On desktop, a phone of `/emcee` beside the
  Simulator and Presentation, switching to a participant's phone (`/participate`), then `/present` on a projection
  screen, as `/demo?mobile=tabs` does. On a phone, the participant's page is only the emcee's own Preview.
- `/emcee`: a light/dark/auto toggle in its header (`ColorModeToggle`, demo or not), everyone's taps (sims marked 🤖, anyone who's left greyed out), the total, and **Reset**, which
  zeroes everyone and drops anyone gone.
  A **Preview** button in its header slides a participant's view in from the left over the whole
  screen (`PreviewSheet`). It's the view itself (`ParticipantView`, as `/participate` shows), with its own
  connection to the room, not the page in an iframe. It opens lurking (`readOnly` in code): joining as a viewer, not counted, with Tap
  disabled. The eye in its header switches to visible, a participant like any other, who stays connected once the
  preview closes. It looks as `/participate` does (its QR code opens `/participate`), without the demo's `?` and gear.
- `/participate#observe`: `/participate` lurking, as a viewer.
- `/present`: the room's shared front screen. It joins read-only, so it isn't counted, and
  shows what the host's **presentation mode** says, following it live: the activity's name (`text-wayfinding`),
  a participant's screen read-only (`participant-readonly`), or particles (`particles`, where this demo starts):
  one per person here, flying in from an edge as they join, sending out a ring as they tap, and off the screen as
  they leave, with no names or numbers. With reduced motion, the particles fade in and out where they are.
  The QR code button in the top left corner, as on the other screens, brings out a QR code for `/participate` (`FloatingQrCode`), drawn
  in the text colour on nothing, so it inverts with the colour mode; drag it anywhere, resize it from its corner
  (or use the arrow keys and `+`/`-`), and switch on a background behind it for a busy screen. Where it is lasts
  the browser session.
- `/participate`: a **Tap** button and your count. Your id is kept per tab, so a reload is still you.
- `/emcee` and `/participate` each have a QR button top-left (`ShareQrButton`), opening that page on another device.
  The emcee's has a tab each for their own page, `/participate` and `/present`.

The **Simulator** brings in some number of sims that join as phones do and tap at random until stopped. The
sims belong to the `/demo` page, not the Simulator tab, so they keep tapping whichever screen is showing.

The **Presentation** tool sets the presentation mode, as the host, and links to `/present`. It's a demo tool
for now, not part of `/emcee`.

## How the shell works

`/emcee` and `/participate` run in iframes, so each is its own client of the room, as on its own device, and
the views lay out at phone size because they really are at phone size. Tools such as the Simulator are plain
React, rendered by the shell; anything that must outlive switching away (the sims) lives with the page.

Not yet: variants that swap which view is the main screen and which the drawer, and moving the other examples
onto the shell.

## Stack

- [Kumo](https://www.npmjs.com/package/@cloudflare/kumo) components, styled through Tailwind v4
- Vite + React 19 + TypeScript 7
- React Compiler (Oxc, via `@vitejs/plugin-react`), so no manual `useMemo`/`useCallback`
- Vite, oxlint and TypeScript config come from [`@playtest-kit/config`](../../packages/config)
- A Cloudflare Worker (`worker/`) answering `/agents/*`, with a `TallyRoom` Agent (Durable Object) for the room's sockets. Everything else is served as static assets. The Worker typechecks against `@cloudflare/workers-types` through its own `worker/tsconfig.json`, so it can't use browser globals by mistake (and the page can't use Worker ones)
- Works offline once loaded: a service worker (`offline.ts`, via [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)) caches the built app, so a refresh with no network still loads the page; `/agents/*` isn't cached. After a deploy, an open page reloads itself onto the new build the next time it's loaded. It's only in builds, so try it with `pnpm preview`, and the dev server removes one a preview left behind on the same port
- Vitest for unit tests (`*.test.ts` next to the code)

## Adding a Durable Object or binding

Declare it in **both** `alchemy.run.ts` (`env`, used by `dev` and deploy) and `previewWorker()` in `vite.config.ts` (used by `preview`), and export its class from `worker/index.ts`. Add new Worker routes to `runWorkerFirst` in both places too, unless they're under `/agents/`.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | Dev server with the Worker and Durable Objects, via `alchemy dev` (port 1337, from `port.ts`) |
| `pnpm dev:lan` | `dev`, on your LAN over HTTPS (self-signed), so phones can use orientation, motion and wake lock |
| `pnpm build` | Typecheck, then production build |
| `pnpm preview` | Production build with the Worker, served locally in workerd |
| `pnpm preview:lan` | `preview`, on your LAN over HTTPS like `dev:lan` |
| `pnpm test` | Vitest, once |
| `pnpm deploy:setup` | Connect or reauthorise Cloudflare in your Alchemy profile (interactive, once per machine) |
| `pnpm run deploy` | Deploy to Cloudflare Workers with [Alchemy](https://alchemy.run) (`alchemy.run.ts`). Needs `run`: bare `pnpm deploy` is a pnpm built-in |
| `pnpm run destroy` | Delete the deployed Worker for the current stage |
| `pnpm typecheck` | [tsrs](https://github.com/oxc-project/tsrs) (Rust port of TypeScript 7) with `--noEmit --fast`, for the page and then `worker/` |
| `pnpm lint` | `lint:oxlint` then `lint:complexity` |
| `pnpm lint:oxlint` | Oxlint with the shared `@playtest-kit/config/oxlint` (Cloudflare preset plus the rules below) |
| `pnpm lint:complexity` | [cccc](https://github.com/moznion/cccc) with limits in the repo-root `cccc.toml` (downloads a pinned binary to `.tools/` on first run) |

## House rules (enforced by lint)

- **No effects outside `src/hooks/effects/`.** `useEffect`, `useLayoutEffect` and `useInsertionEffect` can't be imported or called as `React.useEffect` anywhere else. When you really need an effect, wrap it in a named hook in that folder (see `useDisposeOnUnmount.ts`). Otherwise derive values during render or do the work in event handlers.
- **No inline comments** (`no-inline-comments`): put comments on their own line.
- **Complexity budget:** max cognitive complexity 15 and max cyclomatic complexity 10 per function.
