# Intent: `/present` view in the demo layout test

Confirmed 2026-12-03 via an interview session.

- **Outcome:** In `examples/006-demo-layout-test`, a real `/present` route that shows one of three modes, set live by the emcee's role through a room message:
  - **text-wayfinding**: the activity's name, taken from a small activity type
  - **participant-readonly**: the participant's screen, view-only
  - **custom: particles**: this activity's own view
- **Particles:** one particle per person, simulated ones included. It flies in from an edge when they join, gives off a visible pulse on each tap, and zooms off-screen when they leave. No running tallies and no totals.
- **Control:** a **Presentation** demo tool next to the Simulator, which sends the host's "set present mode" message. It's in the tool drawer on mobile and a panel beside the phone on desktop.
- **Desktop shell:** **Presentation** is a third side of `PhoneStage`, shown one at a time and cycled with one button. On that side, the phone frame is swapped for a small landscape projection-screen mockup in the same column. The grid doesn't widen.
- **Mobile shell:** no projector mockup. The emcee's share screen gets tabs for `/emcee` / `/participate` / `/present` (labelled Presentation).
- **Why:** this is a prototype, to work out how presenting fits into the demo on desktop and mobile before any real event app exists. The pieces may later move into a real event app, but for now they're mounted in the demo while the architecture is figured out.
- **Out of scope:**
  - Other examples
  - Real phases (no phase text)
  - A mobile projector mockup
  - Putting the presentation control on the `/emcee` page itself
  - Widening the desktop layout
