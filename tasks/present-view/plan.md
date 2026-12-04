# Implementation Plan: `/present` view in the demo layout test

_Spec: [`docs/specs/present-view.md`](../../docs/specs/present-view.md) (approved 2026-12-03). Intent:
[`docs/intent/present-view.md`](../../docs/intent/present-view.md). Tasks: [`todo.md`](todo.md)._

## Overview

Give `examples/006-demo-layout-test` a `/present` route, the room's shared screen. The host sets its
**presentation mode** (`text-wayfinding`, `participant-readonly` or `particles`) through a new room message, and
every open `/present` follows it. A **Presentation** demo tool, which replaces the Placeholder tool, is the control.
On desktop, the stage gains a third device, a projector, cycled with one button. On a phone, the emcee's share
screen gets tabs for Emcee / Participate / Presentation.

## Architecture decisions

- **Renames go first, as their own commits, with no change in behaviour** (`lurking` → `readOnly` in code;
  `PhoneStage`/`PhoneSide` → `DeviceStage`/`StageDevice`). Everything after builds on the new names, and the
  renames can be checked on their own: the existing stories and tests pass unchanged apart from the names.
- **The mode is room state**, sent with every `tally` message. That's one message type and one source of truth,
  and every client is up to date on joining. The room's reducer stays the only place that logic lives.
- **The host connection for the tool lives on the demo page**, outside any iframe, like the simulator's sockets.
  It's a second host socket alongside the emcee iframe's, which the room already allows.
- **`/present` renders views directly, not iframes.** Read-only participant reuses `ParticipantView` with
  `readOnly`, which already has its own viewer connection.
- **The particles split into a pure diff, a pure world and a thin canvas.** `diffPeople` and `particleWorld`
  carry all the behaviour and get the tests; the canvas and animation-loop hook only draw.
- **The projector renders its iframe at a virtual 1280×720 and scales it down**, the way the phone renders at
  `PHONE_VIEWPORT`, so `/present` lays out as on a real screen, just small.
- **UI pieces go in `packages/ui`** (stage, projector frame, share tabs), since they're demo-shell parts. Activity,
  modes, room and particles stay in the example.

## Dependency graph

```
T1 readOnly rename ──┐
T2 DeviceStage rename ┼──────────────────────────────┐
                      │                               │
T3 room: presentation mode                            │
   ├── T4 /present route (text + read-only views)     │
   │      ├── T5 Presentation tool ─┐                 │
   │      └── T8 ParticleField ◄────┼── T6 diffPeople │
   │                                │   T7 particleWorld
   │                                │                 │
   │                       T9 DeviceStage: 1–3 devices, centred
   │                       T10 ProjectorFrame + kind ◄┘
   │                       T11 shell `present` (needs T4, T10)
   └── T12 ShareQrButton pages ── T13 /emcee share tabs (needs T4)
T14 docs (after all)
```

**Can run in parallel:** T6 and T7 (pure, no UI) alongside T4/T5. Phase 4 (T9–T10) alongside Phase 3. T12
alongside anything after T1.

## Task list

### Phase 1: Renames (no change in behaviour)
- [x] T1: `lurking` → `readOnly` in code; UI copy unchanged
- [x] T2: `PhoneStage`/`PhoneSide`/`PhoneSides` → `DeviceStage`/`StageDevice`/`StageDevices`

### Checkpoint A: renames
- [ ] Both packages: lint, typecheck, tests, stories pass; example builds
- [ ] `/demo`, `/demo2`, `/compare` look and behave exactly as before

### Phase 2: Mode end to end
- [x] T3: Presentation mode in the room (state, event, messages, host-only)
- [x] T4: `/present` route with `Presentation`: `text-wayfinding` and `participant-readonly` views
- [x] T5: Presentation demo tool replaces Placeholder

### Checkpoint B: mode switching works
- [ ] Switching mode in `/demo`'s tool changes `/present` in another tab within a second
- [ ] `/present` doesn't change the emcee's "here" count
- [ ] Review with human before particles

### Phase 3: Particles
- [x] T6: `diffPeople` (pure, tested)
- [x] T7: `particleWorld` (pure, tested)
- [ ] T8: `ParticleField` canvas, wired into `Presentation`; reduced motion

### Checkpoint C: particles
- [ ] 20 sims: arrive from edges, pulse per tap, leave off-screen; no numbers
- [ ] Reload mid-session: existing particles fade in, don't fly in
- [ ] Review with human (the look) before the shell

### Phase 4: Desktop shell
- [ ] T9: `DeviceStage` cycles one to three devices, vertically centred
- [ ] T10: `ProjectorFrame`, `projectorScale`, `kind: 'projector'`
- [ ] T11: `DemoShellProps.present`; `DesktopDemo` adds the Presentation device; `Demo`/`Demo2` pass `/present`

### Checkpoint D: desktop
- [ ] `/demo`, `/demo2` desktop: Emcee → Participant → Presentation → Emcee; grid unchanged

### Phase 5: Share tabs and docs
- [ ] T12: `ShareQrButton` `pages` tabs; `PhoneHeader` `sharePages`
- [ ] T13: `/emcee` and `/emcee2` pass Emcee / Participate / Presentation
- [ ] T14: GLOSSARY, example README, spec status

### Checkpoint: complete
- [ ] Every success criterion in the spec checked
- [ ] Ask how the branch should land (no PR)

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| The `readOnly` rename touches ~10 files and many stories | Med | Do it first, alone, with a project-wide search for `lurking` in identifiers; stories are the safety net. The UI copy is checked by eye. |
| Vertical centring also moves `/compare`'s phones and `/demo`'s phone | Low | That's intended; check `/compare` at Checkpoint D. |
| The projector at ~28rem wide is ~0.35× scale, so text mode is tiny | Low | Accepted ("small for starters"). Text mode uses viewport units so it fills the screen. |
| Canvas colours don't follow the light/dark toggle | Med | Read Kumo's tokens via `getComputedStyle` each frame or on `colorMode` change (`useColorMode`). |
| A frame-rate loop in a hidden iframe wastes CPU | Low | All devices stay loaded; pause the loop when `document.hidden` or the canvas is 0×0. |
| Socket ids: sims reconnecting look like leave + arrive | Low | Matches the room's own semantics. The first-message rule stops reloads looking like an arrival burst. |
| Mode messages from the tool's host socket race with the emcee's reset | Low | Different fields; the reducer keeps the mode through reset (tested). |

## Open questions

None. The spec's were settled in review.
