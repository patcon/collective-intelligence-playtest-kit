# Tasks: `/present` view in the demo layout test

Plan: [`plan.md`](plan.md). Spec: [`docs/specs/present-view.md`](../../docs/specs/present-view.md). Paths are
relative to the repo root.

- **Example** (`examples/006-demo-layout-test`): `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`.
- **UI package** (`packages/ui`): `pnpm test:unit`, `pnpm test:stories`, `pnpm typecheck`, `pnpm lint`.
- **Browser checks:** `mise exec node@24.16.0 -- agent-browser`.
- **Dev servers:** run them as background tasks and stop them afterwards. The user may already have `dev:lan` on 1337.

## Phase 1: Renames (no change in behaviour)

## Task 1: `lurking` → `readOnly` in code

**Description:** Rename every code identifier that says `lurking` to `readOnly`, in `packages/ui` and 006. The UI
copy ("lurking", tooltips, the eye toggle's labels) and `OBSERVE_HASH` stay as they are. `useObserving` becomes
`useReadOnly`. This is a mechanical rename, so it's allowed to touch more than five files.

**Acceptance criteria:**
- [ ] No identifier, prop or type contains `lurking` (`grep -rn "lurking" packages/ui/src examples/006-demo-layout-test/src`
      returns only UI strings and comments describing the UI).
- [ ] The UI still says "lurking" where it did.
- [ ] No change in behaviour.

**Verification:**
- [ ] UI: `pnpm test:unit && pnpm test:stories && pnpm typecheck && pnpm lint`
- [ ] Example: `pnpm test && pnpm typecheck && pnpm lint && pnpm build`
- [ ] Manual: `/emcee2` Preview's eye toggle still switches between viewer and participant

**Dependencies:** None

**Files likely touched:** `packages/ui/src/{PhoneHeader/PhoneHeader,RoomStatusDot/RoomStatusDot,demo/components/PreviewSheet,demo/standIns/StandInPages}.tsx` and their stories;
`examples/006-demo-layout-test/src/pages/{ParticipantView,Participate,Emcee}.tsx`, `src/room/protocol.ts` (comment), `README.md`

**Estimated scope:** Medium (mechanical, many files)

## Task 2: `PhoneStage` → `DeviceStage`

**Description:** Rename `PhoneStage` → `DeviceStage`, `PhoneSide` → `StageDevice` and `PhoneSides` → `StageDevices`
(the `sides` prop becomes `devices`), including the file, story and `packages/ui` exports. Update users: `DesktopDemo`,
006's `Compare.tsx` and README.

**Acceptance criteria:**
- [ ] No `PhoneStage`/`PhoneSide` left in source or docs (except history).
- [ ] No change in behaviour.

**Verification:**
- [ ] UI and example checks as in Task 1
- [ ] Manual: `/compare` and `/demo` on desktop look the same as before

**Dependencies:** None

**Files likely touched:** `packages/ui/src/demo/components/{PhoneStage→DeviceStage}.tsx`, `…/PhoneStage.stories.tsx`, `…/DesktopDemo.tsx`,
`packages/ui/src/index.ts`, `examples/006-demo-layout-test/src/pages/Compare.tsx`, `examples/006-demo-layout-test/README.md`

**Estimated scope:** Medium

## Checkpoint A: renames
- [ ] All checks pass in both packages; the example builds
- [ ] `/demo`, `/demo2`, `/compare` unchanged

## Phase 2: Mode end to end

## Task 3: Presentation mode in the room

**Description:** Add `src/room/presentationMode.ts` (`PRESENTATION_MODES`, `PresentationMode`,
`DEFAULT_PRESENTATION_MODE = 'text-wayfinding'`, `isPresentationMode`). `TallyState` gains `presentation`, and
`INITIAL_TALLY` sets it to `'particles'`. The reducer handles `{ type: 'presentation', mode }`, and `reset` keeps it.
`ClientMessage` and `ToClient` carry it, and both parsers validate it. `TallyRoom` accepts the message from `host` only.

**Acceptance criteria:**
- [ ] `reduce` sets the mode; `reset` keeps it; a fresh room is on `particles`.
- [ ] Parsers reject unknown or missing modes.
- [ ] A non-host `presentation` message is ignored by the room.

**Verification:**
- [ ] Example: `pnpm test` (new cases in `tallyRoom.test.ts`, a new `presentationMode.test.ts`, protocol parse cases), `pnpm typecheck`, `pnpm lint`

**Dependencies:** None (do after Checkpoint A to avoid conflicts)

**Files likely touched:** `src/room/presentationMode.ts` (+ test), `src/room/tallyRoom.ts` (+ test), `src/room/protocol.ts`, `worker/TallyRoom.ts`, `src/room/useTally.ts` (if it needs to expose the mode)

**Estimated scope:** Medium

## Task 4: `/present` route with text and read-only views

**Description:** Add `src/activity.ts` (`Activity`, `ACTIVITY = { name: 'Tap counter' }`). Add `src/pages/Present.tsx`,
lazily routed at `/present` in `App.tsx`, which joins as `viewer` and renders `src/presentation/Presentation.tsx`.
`Presentation` takes an optional `mode`, defaults to `text-wayfinding`, and picks `PresentationText` or
`ParticipantView readOnly` (no demo controls, QR to `/participate`). For now, `particles` renders a stand-in until
Task 8. The layout is full-viewport landscape, with a corner status dot and the spinner until the first message.

**Acceptance criteria:**
- [ ] `/present` shows the room's mode and switches live when it changes.
- [ ] `/present` isn't counted in the emcee's "here".
- [ ] `<Presentation />` with no `mode` shows the text view.

**Verification:**
- [ ] Example: `pnpm typecheck && pnpm lint && pnpm build`
- [ ] Manual: open `/present` (dev server); change the mode by hand (temporarily, or after Task 5) and watch it follow

**Dependencies:** Task 3

**Files likely touched:** `src/activity.ts`, `src/App.tsx`, `src/pages/Present.tsx`, `src/presentation/Presentation.tsx`, `src/presentation/PresentationText.tsx`

**Estimated scope:** Medium

## Task 5: Presentation demo tool

**Description:** Add `src/presentation/PresentationPanel.tsx`: a Kumo `Radio` group of the three modes, with labels
from the spec. It shows the room's current mode, sends `{ type: 'presentation', mode }` on change, and has a link to
open `/present` in a new tab. `demoTools` puts it in place of the Placeholder tool (`ProjectorScreenIcon`). `Demo` and
`Demo2` give it its own `RoomProvider role="host"`.

**Acceptance criteria:**
- [ ] On `/demo` (desktop panel) and `/demo2` (phone drawer tab), choosing a mode changes every open `/present`.
- [ ] The panel reflects a mode changed elsewhere (a second tab).
- [ ] The Placeholder tool is gone.

**Verification:**
- [ ] Example: `pnpm typecheck && pnpm lint && pnpm build`
- [ ] Manual (agent-browser): `/demo` + `/present` side by side, cycle all three modes

**Dependencies:** Task 4

**Files likely touched:** `src/presentation/PresentationPanel.tsx`, `src/pages/demoContent.tsx`, `src/pages/Demo.tsx`, `src/pages/Demo2.tsx`

**Estimated scope:** Medium

## Checkpoint B: mode switching
- [ ] All example checks pass
- [ ] Mode changes propagate within a second; `/present` isn't counted
- [ ] **Review with human before particles**

## Phase 3: Particles

## Task 6: `diffPeople`

**Description:** `src/presentation/particles/particleEvents.ts`: `diffPeople(prev | null, next) → ParticleEvent[]`.
`prev === null` (the first message) gives `appear` events, which fade in place, rather than `arrive`. A count that
went up gives one `pulse`. A disconnect or removal gives `depart`. Reconnecting gives `arrive`.

**Acceptance criteria:**
- [ ] Covers the first message, arrive, pulse (once, even for +3), no pulse on a drop (reset), and depart on disconnect and on removal.

**Verification:**
- [ ] Example: `pnpm test` (`particleEvents.test.ts`)

**Dependencies:** Task 3 (the `Tally` type only)

**Files likely touched:** `src/presentation/particles/particleEvents.ts` (+ test)

**Estimated scope:** Small

## Task 7: `particleWorld`

**Description:** `src/presentation/particles/particleWorld.ts`: the world state (particles with position, velocity,
target, phase; rings with age). `apply(world, event, bounds, rng)` handles each event kind (an arrive starts outside a
random edge; a depart aims for the nearest edge). `step(world, dt, bounds)` moves, drifts, ages rings, and removes
departed particles once off-screen. It takes a `reducedMotion` flag (no drift or flight; fades instead).

**Acceptance criteria:**
- [ ] Arrive starts outside the bounds and ends inside them.
- [ ] Depart heads for the nearest edge and is removed once outside.
- [ ] Rings expire. Reduced motion never moves a particle.

**Verification:**
- [ ] Example: `pnpm test` (`particleWorld.test.ts`, with a seeded rng)

**Dependencies:** Task 6 (the event type)

**Files likely touched:** `src/presentation/particles/particleWorld.ts` (+ test)

**Estimated scope:** Small

## Task 8: `ParticleField`

**Description:** `useParticleWorld(people)` diffs each update into the world and runs the `requestAnimationFrame`
loop, paused when the page is hidden or the canvas is 0×0. `ParticleField` draws a DPR-aware `<canvas>` with colours
from Kumo tokens that follow the colour mode, and reads `prefers-reduced-motion`. It replaces the stand-in in
`Presentation`.

**Acceptance criteria:**
- [ ] Particles arrive, pulse and depart as the spec describes; no numbers.
- [ ] Light and dark both look right; reduced motion fades without movement.

**Verification:**
- [ ] Example: `pnpm typecheck && pnpm lint && pnpm build`
- [ ] Manual (agent-browser): `/demo` simulator with 20 sims and `/present` open; start, watch taps, stop; reload mid-run

**Dependencies:** Tasks 4, 6, 7

**Files likely touched:** `src/presentation/particles/useParticleWorld.ts`, `src/presentation/particles/ParticleField.tsx`, `src/presentation/Presentation.tsx`

**Estimated scope:** Medium

## Checkpoint C: particles
- [ ] All example checks pass
- [ ] Spec success criterion 3 holds
- [ ] **Review the look with the human before the shell work**

## Phase 4: Desktop shell

## Task 9: `DeviceStage` cycles one to three devices, centred

**Description:** `StageDevices` allows one to three devices. The button cycles to the next one ("Switch to
<label>"), with the same slide and reduced-motion behaviour. The stage centres its device vertically.

**Acceptance criteria:**
- [ ] With three devices, the button cycles through all three and back to the first.
- [ ] With one or two, it behaves as before (apart from centring).
- [ ] The device is vertically centred.

**Verification:**
- [ ] UI: `pnpm test:stories` (new three-device story with play steps), `pnpm typecheck`, `pnpm lint`
- [ ] Manual: `/compare` still looks right, centred

**Dependencies:** Task 2

**Files likely touched:** `packages/ui/src/demo/components/DeviceStage.tsx` (+ stories)

**Estimated scope:** Small

## Task 10: `ProjectorFrame` and `kind: 'projector'`

**Description:** `ProjectorFrame`: a plain bezelled 16:9 screen on a small stand. Its iframe is at a virtual
1280×720, scaled by `projectorScale` (in `demo/lib/`, next to `phoneScale`). Its address caption under it opens the
page in a new tab. `StageDevice.kind` defaults to `'phone'`, and `DeviceStage` renders the frame for `'projector'`.

**Acceptance criteria:**
- [ ] A projector device fits the column's width, keeps 16:9, and is centred.
- [ ] Its address opens in a new tab.
- [ ] Phones are unchanged.

**Verification:**
- [ ] UI: `pnpm test:unit` (`projectorScale.test.ts`), `pnpm test:stories` (`ProjectorFrame` story; the three-device story with a projector), `pnpm typecheck`, `pnpm lint`

**Dependencies:** Task 9

**Files likely touched:** `packages/ui/src/demo/components/ProjectorFrame.tsx` (+ story), `packages/ui/src/demo/lib/projectorScale.ts` (+ test), `packages/ui/src/demo/components/DeviceStage.tsx`

**Estimated scope:** Medium

## Task 11: The shell's `present` device

**Description:** `DemoShellProps` gains `present?: RouteSrc` and `addresses.present`. `DesktopDemo` adds
`{ kind: 'projector', label: 'Presentation', src: present }`. `ToolDrawerDemoShellProps` keeps it. Mobile shells
ignore it. 006's `Demo` and `Demo2` pass `present="/present"`.

**Acceptance criteria:**
- [ ] Desktop `/demo` and `/demo2` cycle Emcee → Participant → Presentation → Emcee (`/demo2`: Emcee → Presentation).
- [ ] The grid is unchanged.
- [ ] Mobile shells are unchanged.

**Verification:**
- [ ] UI and example checks
- [ ] Manual (agent-browser, desktop width): cycle, switch modes in the panel, watch the projector follow

**Dependencies:** Tasks 4, 10

**Files likely touched:** `packages/ui/src/demo/types.ts`, `packages/ui/src/demo/components/DesktopDemo.tsx`, `examples/006-demo-layout-test/src/pages/{Demo,Demo2}.tsx`

**Estimated scope:** Small

## Checkpoint D: desktop
- [ ] All checks pass in both packages
- [ ] Spec success criteria 4 and 6 hold

## Phase 5: Share tabs and docs

## Task 12: `ShareQrButton` page tabs

**Description:** `ShareQrButton` gains `pages?: ReadonlyArray<{ label; url }>`. With two or more, the dialog shows
Kumo `Tabs` over the QR code, starting on the first page. `PhoneHeader` passes `sharePages` through. Without `pages`,
nothing changes.

**Acceptance criteria:**
- [ ] Switching tabs changes the QR code and the URL row.
- [ ] Without `pages`, the dialog is as before.

**Verification:**
- [ ] UI: `pnpm test:stories` (a story with `pages`; a play step asserts the `alt` URL changes), `pnpm typecheck`, `pnpm lint`

**Dependencies:** Task 1

**Files likely touched:** `packages/ui/src/ShareQrButton/ShareQrButton.tsx` (+ stories), `packages/ui/src/PhoneHeader/PhoneHeader.tsx`

**Estimated scope:** Small

## Task 13: Share tabs on `/emcee`

**Description:** `/emcee` and `/emcee2` pass Emcee / Participate / Presentation (absolute URLs on this origin) to the
header's `sharePages`. `/participate` keeps its single code.

**Acceptance criteria:**
- [ ] On a phone (and inside the desktop mockup), the emcee's share screen has the three tabs with the right URLs.
- [ ] `/participate` is unchanged.

**Verification:**
- [ ] Example: `pnpm typecheck && pnpm lint && pnpm build`
- [ ] Manual (agent-browser, phone width): `/demo2` → share → each tab

**Dependencies:** Tasks 4, 12

**Files likely touched:** `examples/006-demo-layout-test/src/pages/Emcee.tsx`

**Estimated scope:** XS

## Task 14: Docs

**Description:** GLOSSARY gains presentation mode, `/present`, and read-only vs. "lurking". The 006 README lists
`/present`, the Presentation tool and the share tabs. The spec status is set to built.

**Acceptance criteria:**
- [ ] The docs match the code and name the renamed components.

**Verification:**
- [ ] Read-through; links resolve

**Dependencies:** All above

**Files likely touched:** `GLOSSARY.md`, `examples/006-demo-layout-test/README.md`, `docs/specs/present-view.md`

**Estimated scope:** Small

## Checkpoint: complete
- [ ] Every spec success criterion checked (1–8)
- [ ] All checks pass in both packages; the example builds
- [ ] Ask how the branch should land (no PR)

## Later

- [ ] **Two status dots in `participant-readonly`.** `/present` shows its own connection dot (top-right, green) and the
      participant header's (grey, read-only) at once. Decide whether to hide one, and which. Raised at Checkpoint B
      (2026-12-03); deferred by the user.
