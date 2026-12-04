# Spec: `/present` view in the demo layout test

_Status: built (2026-12-03) on branch `present-view`. Intent: [`docs/intent/present-view.md`](../intent/present-view.md). Plan: [`tasks/present-view/`](../../tasks/present-view/)._

## Objective

Add a third screen to the tap counter in `examples/006-demo-layout-test`: `/present`, the room's shared screen
(a projector, or a TV in the room), next to `/emcee` and `/participate`. What it shows is room state, set by the
host and followed live by every open `/present`. There are three **presentation modes**:

| Mode id | Label | Shows |
|---|---|---|
| `text-wayfinding` | Text (wayfinding) | The activity's name, large and centred, so people in the room know where they are. |
| `participant-readonly` | Read-only participant | The participant's screen, read-only: not counted, can't tap. |
| `particles` | Custom: particles | The tap counter's own view (below). |

The point is a prototype: to work out how a shared screen fits into the demo shell on desktop and on a phone,
before any real event app exists. **User:** an evaluator (mostly the author) trying out the demo.

### User stories

- As an evaluator on desktop at `/demo` or `/demo2`, I press the device's switch button and it cycles
  Emcee → Participant → Presentation → Emcee. On Presentation, the phone slides away and a small landscape
  projection screen slides in, in the same spot, showing `/present`.
- As an evaluator, I pick a mode in the **Presentation** tool (a panel beside the device on desktop; a tab in the
  emcee's tool drawer on a phone), and every open `/present` switches to it.
- As an evaluator opening the demo, `/present` is already on `particles`. I start the simulator: particles fly in
  from the edges as sims join, pulse each time one taps, and shoot off-screen when one leaves.
- As an emcee on a phone, I open the share screen and choose a tab (Emcee / Participate / Presentation) to show
  that page's QR code, so I can open `/present` on the room's screen.
- As anyone, I open `/present` directly in a browser and it works as a page of its own.

### Particles, precisely

- One particle per person in the room's tally whose `connected` is true. Sims count as people.
- **Arrive:** a person who wasn't there appears just outside a random edge and eases to a resting spot inside.
- **Pulse:** each time a person's `count` goes up, their particle sends out a ring that grows and fades.
  A jump of more than one between messages is one pulse. A drop (reset) is no pulse.
- **Depart:** when a person is gone, or `connected` turns false, their particle speeds off the nearest edge and
  is then removed.
- At rest, particles drift gently so the screen never looks frozen.
- No counts, names, or totals are shown anywhere on it.
- With `prefers-reduced-motion`, there's no drift or flight: particles fade in and out where they are, and a pulse
  is a single brief highlight.
- On the first message after loading, everyone already there appears in place (faded in), not flying in, so a
  reload doesn't look like a crowd arriving.

### Out of scope

- Other examples. Moving any of this into `packages/common`, except the shell and share pieces below.
- Phases or phase text.
- A projector mockup in the mobile shells.
- A presentation control on `/emcee` itself.
- Widening the desktop grid. The projection screen is just small.
- Share tabs for participants: `/participate` keeps its single QR code.
- Persisting the mode beyond the room's own state (it lives as long as the Durable Object's state does).

## Design

### Naming: "lurking" is UI copy only

"Lurking" stays as the word people see (the eye toggle, its tooltips). Underneath, the code says **read-only**,
matching the room's existing `viewer` role and the `participant-readonly` mode:

- `ParticipantView`'s `lurking` prop → `readOnly`.
- `PhoneHeader`'s, `RoomStatusDot`'s, `PreviewSheet`'s and the stand-in pages' `lurking` props → `readOnly`.
- `useObserving` on `/participate` → `useReadOnly`. `OBSERVE_HASH` (`#observe`) stays, since it's a URL people may
  have bookmarked.

This rename is its own commit, made before the rest, with no change in behaviour.

### Room: presentation mode as room state

- `TallyState` gains `presentation: PresentationMode`. `INITIAL_TALLY` sets it to `'particles'`, since this demo
  exists to show the particles off.
- A new event `{ type: 'presentation'; mode: PresentationMode }` sets it. `reset` leaves it alone.
- `ClientMessage` gains `{ type: 'presentation'; mode: PresentationMode }`. `TallyRoom` accepts it only from
  `host` connections, like `reset`.
- `ToClient` (`type: 'tally'`) gains `presentation: PresentationMode`, so every client hears the mode with the
  tallies, on joining and after every change. `parseToClient` and `parseClientMessage` validate it with
  `isPresentationMode`.

```ts
// src/room/presentationMode.ts
export const PRESENTATION_MODES = ['text-wayfinding', 'participant-readonly', 'particles'] as const;
export type PresentationMode = (typeof PRESENTATION_MODES)[number];

/** What a presentation shows when it isn't told otherwise. */
export const DEFAULT_PRESENTATION_MODE: PresentationMode = 'text-wayfinding';

export function isPresentationMode(value: unknown): value is PresentationMode {
  return PRESENTATION_MODES.some((mode) => mode === value);
}
```

The **component** defaults to `text-wayfinding` (`DEFAULT_PRESENTATION_MODE`): `Presentation` takes an optional
`mode` and falls back to it. Only this demo's **room** starts on `particles`.

### Activity type

A small, example-local description of the activity, so that the text mode and the Presentation tool don't
hard-code it:

```ts
// src/activity.ts
export interface Activity {
  /** Shown large in the `text-wayfinding` presentation mode. */
  name: string;
}

export const ACTIVITY: Activity = { name: 'Tap counter' };
```

Deliberately minimal. Fields are added only once something reads them.

### `/present` page

- `App.tsx` routes `/present` to a lazily loaded `Present` page, like the others.
- `Present` joins the room as `viewer` (not counted) and renders `<Presentation mode={...} />`, which picks the view:
  - `text-wayfinding` → `PresentationText` (`ACTIVITY.name`)
  - `participant-readonly` → `ParticipantView` with `readOnly`, rendered directly rather than in an iframe. It has
    its own viewer connection, as the emcee's preview does, and no demo controls (`inPreview`-style). Its QR code
    opens `/participate`.
  - `particles` → `ParticleField`
- Loading: the page's spinner until the first message arrives.
- It's laid out for a landscape screen, filling the viewport, with no phone header. The room's status dot stays
  visible in a corner so a dropped connection is noticeable.

### Particles: logic apart from drawing

- `src/presentation/particles/particleEvents.ts` (pure): `diffPeople(prev, next) → Array<ParticleEvent>`, where
  `ParticleEvent` is `{ type: 'arrive' | 'pulse' | 'depart'; id }`. This is the testable heart of it.
- `src/presentation/particles/particleWorld.ts` (pure): positions, velocities and ring lifetimes. `step(world, dt)`
  and `apply(world, event, bounds)`, with a seedable random number generator for tests.
- `src/presentation/particles/ParticleField.tsx`: a `<canvas>` sized to its box (device-pixel-ratio aware), a
  `requestAnimationFrame` loop in a hook (`useParticleWorld`), and colours read from Kumo's semantic tokens, so it
  works in light and dark mode.
- No new dependencies: Canvas 2D is enough for ≤200 particles.

### Presentation demo tool

- `src/presentation/PresentationPanel.tsx`: Kumo's radio group (or segmented control) of the three modes, showing
  the mode the room reports and sending `{ type: 'presentation', mode }` on change. It has a link to open `/present`
  in a new tab.
- It needs a host connection. `Demo` and `Demo2` wrap the tool in its own `RoomProvider role="host"`, the same way
  the simulator owns its sockets on the demo page, not inside any iframe.
- Added to `demoTools(...)` in `demoContent.tsx` as
  `{ id: 'presentation', label: 'Presentation', icon: <ProjectorScreenIcon /> }`, **replacing** the "Placeholder"
  tool, which only existed to show a second tool.

### Desktop shell: devices on a stage (`packages/ui`)

The stage now holds more than phones, so its names stop saying "phone":

| Today | Becomes | Why |
|---|---|---|
| `PhoneStage` | `DeviceStage` | It shows a phone or a projection screen. |
| `PhoneSide` | `StageDevice` | One device on the stage: what it is, its label and its page. |
| `PhoneSides` | `StageDevices` | One to three of them. |

- `StageDevice` gains `kind?: 'phone' | 'projector'` (default `'phone'`), alongside its `label`, `src`, `address`
  and `frameClassName`.
- `StageDevices` allows one to three devices. The switch button cycles to the next one ("Switch to presentation"),
  keeping the existing slide-off/slide-back animation and reduced-motion behaviour.
- The stage **centres its device vertically** in the space it's given, for both kinds. This is a change for the
  phone too, which is top-aligned today.
- A `projector` device renders a `ProjectorFrame`: a plain bezelled 16:9 screen on a small stand, scaled to the
  column's width (`ScaledToFit`, shared with `PhoneFrame`). It has no address bar inside the screen; the address goes
  in a small caption under it (`AddressLink`, as in the phone's address bar), which still opens the page in a new tab. Its iframe renders at a
  fixed virtual size (1280×720) and is scaled down, so `/present` lays out as it would on a real projector.
- `DemoShellProps` gains `present?: RouteSrc` (and `addresses.present`). `DesktopDemo` adds a third device
  `{ kind: 'projector', label: 'Presentation', src: present }` when given. `Demo` and `Demo2` pass
  `present="/present"`. `ToolDrawerDemoShellProps` keeps `present`, since its desktop view uses `DesktopDemo`.
- Mobile shells ignore `present`.
- Every device stays loaded and the hidden ones are only invisible, as now. A third iframe is fine at this scale.

### Share screen tabs (`packages/ui`)

- `ShareQrButton` gains `pages?: ReadonlyArray<{ label: string; url: string }>`. Given two or more, the full-screen
  dialog shows Kumo tabs over the QR code, one per page, starting on the first. Without `pages`, nothing changes.
- `PhoneHeader` passes a `sharePages` prop through to it.
- `/emcee` (and `/emcee2`) pass Emcee / Participate / Presentation, so this works wherever the emcee page is shown:
  on a phone, and inside the desktop mockup.

## Tech stack

React 19 (React Compiler; no hand-written memoization), Kumo UI 2.19, Phosphor icons, Tailwind 4, Cloudflare
Agents SDK 0.34 (`TallyRoom`), Vite 8, Vitest 5, Storybook 10 (`packages/ui`). TypeScript checked with `tsrs`.
No new dependencies.

## Commands

```sh
# example
pnpm --filter 006-demo-layout-test dev          # https://localhost:1337 (user may already run dev:lan on 1337)
pnpm --filter 006-demo-layout-test test         # vitest run
pnpm --filter 006-demo-layout-test lint
pnpm --filter 006-demo-layout-test typecheck
pnpm --filter 006-demo-layout-test build

# ui package
pnpm --filter @playtest-kit/ui test:unit
pnpm --filter @playtest-kit/ui test:stories
pnpm --filter @playtest-kit/ui lint
pnpm --filter @playtest-kit/ui typecheck
pnpm storybook
```

## Project structure

```
examples/006-demo-layout-test/
  src/activity.ts                             → Activity type + ACTIVITY
  src/room/presentationMode.ts                → PresentationMode, PRESENTATION_MODES, default, guard (+ test)
  src/room/{tallyRoom,protocol}.ts            → `presentation` state, event, message (+ tests)
  worker/TallyRoom.ts                         → accept `presentation` from host only
  src/pages/Present.tsx                       → /present route: viewer connection
  src/presentation/Presentation.tsx           → picks the mode's view; defaults to text-wayfinding
  src/presentation/PresentationText.tsx
  src/presentation/PresentationPanel.tsx      → the demo tool
  src/presentation/particles/particleEvents.ts → diffPeople (+ test)
  src/presentation/particles/particleWorld.ts  → step/apply (+ test)
  src/presentation/particles/useParticleWorld.ts
  src/presentation/particles/ParticleField.tsx
packages/ui/src/
  demo/components/DeviceStage.tsx             → renamed from PhoneStage: 1–3 devices, `kind`, cycle, centred
  demo/components/ProjectorFrame.tsx          → the projection-screen mockup (+ story)
  demo/components/PhoneFrame.tsx              → split out of DeviceStage (+ story): `PhoneBody` in `ScaledToFit`
  demo/components/PhoneBody.tsx               → the phone's look, at a real phone's size (+ story); 002's `/demo` uses it too
  demo/components/ScaledToFit.tsx, AddressLink.tsx → shared by both frames
  demo/lib/fitScale.ts, deviceSizes.ts        → replace `phoneScale`/`projectorScale` (+ test)
  demo/types.ts, demo/components/DesktopDemo.tsx → `present`
  ShareQrButton/ShareQrButton.tsx             → `pages` tabs (+ story)
  PhoneHeader/PhoneHeader.tsx                 → `sharePages`; `lurking` → `readOnly`
```

Files are kept under ~150 lines and components under ~100, per `skills/engineering-standards`.

## Code style

Follow the existing example: named exports, pure logic outside components, comments explaining *why* in
full sentences, and roles and messages validated at the socket boundary. For example, the reducer stays a
switch over events:

```ts
case 'presentation':
  return { ...state, presentation: event.mode };
case 'reset':
  return { ...state, people: state.people.filter((t) => t.connected).map((t) => ({ ...t, count: 0 })) };
```

## Testing strategy

- **Unit (Vitest), example:**
  - `reduce` handles `presentation` and keeps the mode through `reset`. The room starts on `particles`.
  - `parseClientMessage` and `parseToClient` reject unknown modes.
  - `diffPeople` covers arrive, pulse (once per change, none on reset), depart on disconnect and on removal, and the
    first message being treated as already present.
  - `particleWorld` covers depart heading for the nearest edge and removal once off-screen, using a seeded random
    number generator.
- **Unit, ui:** `fitScale` fits the column.
- **Stories (Storybook + vitest addon), ui:**
  - `DeviceStage` with three devices, where the button cycles through all three and back, vertically centred.
  - `ProjectorFrame`, `PhoneFrame` and `PhoneBody` on their own.
  - `ShareQrButton` with `pages`, where switching tabs changes the QR code's `alt` URL.
  - The existing `lurking` stories keep passing after the rename to `readOnly`.
- **Not tested:** canvas drawing itself and the animation loop. Checked by eye instead.
- **Manual check (agent-browser via mise node 24.16.0):**
  - `/demo` on desktop: cycle to Presentation, switch modes in the Presentation panel, and start 20 sims to see the
    particles arrive, pulse and leave.
  - `/demo2` at phone width: Presentation in the drawer, and the share tabs.
  - `/present` on its own.

## Boundaries

- **Always:** pass lint, typecheck and tests in both packages, plus the example's `pnpm build`. Run dev servers as
  background tasks and stop them afterwards. Update `GLOSSARY.md` (presentation mode, `/present`, read-only vs.
  "lurking") and the example's README, which mentions `lurking` and `PhoneStage`.
- **Ask first:** adding a dependency (for example, an animation or particle library); moving `Activity` or
  presentation modes into `packages/common`; changing how `/demo` (not `/demo2`) behaves on a phone.
- **Never:** put sim-specific code in the room; let a non-host change the mode; use synthesized sounds; open a PR
  (ask how it should land).

## Success criteria

1. `/present` loads on its own, joins as a viewer (the emcee's "here" count doesn't change), and shows the
   current mode, which is `particles` in a fresh room.
2. Changing the mode in the Presentation tool changes every open `/present` within a second, with no reload.
   A participant or viewer sending `presentation` has no effect.
3. In `particles`, with 20 sims: 20 particles arrive from edges, each sim tap shows a pulse on that sim's particle,
   and stopping the sims sends every particle off-screen. No numbers appear.
4. On desktop `/demo` and `/demo2`, one button cycles Emcee → Participant → Presentation → Emcee. Presentation is a
   landscape projection-screen mockup in the same column, vertically centred, and the grid is unchanged.
5. On a phone, the emcee's share screen has Emcee / Participate / Presentation tabs, each with the right QR code.
   `/participate` still shows a single QR code.
6. Reduced motion: no flying or drifting, and the device switch is instant.
7. No `lurking` left in code identifiers; the UI still says "lurking".
8. Lint, typecheck and tests pass in both packages, and the example builds.

## Built differently

- **The Presentation tool brings its own host connection** (`PresentationPanel` wraps itself in a host
  `RoomProvider`), so `Demo` and `Demo2` don't change for it.
- **The particle view is generic.** `ParticleField` takes items (an id, whether present, a pulse count) and a
  label, not tallies; `Presentation` maps the tap counter's tallies onto them, so the particles can later stand
  for something other than people.
- **No pause when hidden.** A page in the stage's iframe can't tell the stage has hidden it, so the frame loop
  runs on; the browser already pauses hidden tabs, and the drawing is cheap.
- **Frame loop:** effects live only in `src/hooks/effects/`, so the loop is `useAnimationFrame` there, and each
  frame applies the newest tally before stepping, rather than a separate effect per tally.
- **Each device has its own frame** (`PhoneFrame`, `ProjectorFrame`), all kept mounted, since moving an iframe to
  another parent reloads it.
- **Along the way:** a quick second press as the device slid back left it stuck off the page (so before this work
  too); the stage now ignores presses until the device is still. The device also slides off the whole window, not
  just its own width.

## Resolved in review

- Mode ids: `text-wayfinding`, `participant-readonly`, `particles`. The label is "Presentation", not "Present"
  (the route stays `/present`).
- Default: the `Presentation` component falls back to `text-wayfinding`; this demo's room starts on `particles`.
- Read-only participant: render `ParticipantView` directly, not an iframe.
- The Presentation tool replaces the Placeholder tool.
- Projector look: a plain bezelled 16:9 screen on a small stand.
- Only the emcee's share screen gets tabs.
- `lurking` becomes `readOnly` in code; `PhoneStage`/`PhoneSide` become `DeviceStage`/`StageDevice`.

## Open questions

None.
