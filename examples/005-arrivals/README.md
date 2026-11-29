# 005-arrivals

An immersive, in-person audiovisual experience, from the moment people first open `/participate`: every phone
adds its light and sound to the room's as people arrive. Each phone's screen goes from black to white (or, with **Sundown Lightning**, down through sunset into night), and thirty tones glide from a
random cluster into one chord (after the THX deep note). When the count reaches
the threshold, the chord lands, holds, and fades. Or, with the **Jungle** sound, a night of crickets fills
into a dense rainforest and a far-off storm, and the threshold lands a thunderclap that silences it. Adapted from the arrival canvas in
`polislike-partykit-reaction-canvas`. Built on the same room pieces as [`002`](../002-matchmaking).

## Pages

- `/` redirects to `/demo`.
- `/demo`: the host.
  - **Reset demo**, at the top, over Emcee interface and Simulate participants: back to Arriving, with any simulation cancelled. Phones stay in the room.
  - **Emcee interface**: running the room: a stepper through Arriving → Activity (Back and Next arrows either side of
    the steps; tap a step to jump to it), the count against the threshold, and the threshold.
    Reaching the threshold moves the room on to Activity by itself; the stepper gets there early.
    A full room never stays on Arriving: Back onto one moves straight on again, so every phone replays the finale.
  - **Simulate participants**: how many people, over how many seconds, and in what shape (bell, rush, steady).
    Start begins a fresh run; Cancel removes every simulated person.
  - **Configuration**, across the bottom: setting up the room, in columns (counting, audio, visual, haptics). **Count source** picks which phones count: **Participants: Connected** (every
    phone with `/participate` open) or **Participants: Ready** (only those that tapped Ready for Demo). Simulated people
    count either way.
    **Audio** picks what phones play: **THX Deep Note** (the default) or **Jungle** (**Orchestra Tuning** is listed, disabled, as still to come).
    **Sound before first join** (on by default) has phones play the sound's opening quietly while the
    room is empty (the deep note's cluster, or the jungle's crickets), swelling from there as people arrive; off, they start silent.
    **Sound dispersal** shows **All phones** (every phone plays all of it); **No phones** and **Distributed** are listed, disabled, as still to come (see `TODO.md`).
    **Visual** picks what their screens do: **Dark to Light** (the default; black to white) or **Sundown Lightning**
    (to go with the jungle: a sky from mid-sunset down into night, then, as the finale starts, a flash of
    lightning just ahead of the thunderclap, and back to the dark). Either visual plays with either audio.
    **Show numbers** (on by default) puts the count over the threshold on every screen, phones and `/present` alike; off, they fade out, leaving only the colour.
    **Haptic** shows **None**; **Strength increasing** and **Rate increasing** are listed, disabled, as still to come.
  - **Participant interface**: a QR code for `/participate`.
  - **Presentation view**, under Participant interface: a link to `/present`.
  - **Footer**: a link to the jungle sound's credits (`scripts/jungle/CREDITS.md` on GitHub).
- `/participate`: a start screen whose tap unlocks audio and keeps the screen awake, then the canvas.
  The phone connects as the page loads (counted under Connected), so the count is already there when you tap
  Ready for Demo, which counts it under Ready.
  Each time the room moves on from Arriving (the room's `finales` count goes up), the phone's count climbs
  quickly to the threshold, with the deep note following, then the finale plays. The climb starts from the
  count the phone last showed on Arriving, or from 0 after Back onto a full room. Both are the phone's own,
  not steps of the room's: the finale shows for `FINALE_MS`, then the activity. The numbers fade into the full screen (white, or night) first;
  then the activity (a placeholder card) comes in with a short fade while the chord is still fading, and the chord rings out under it.

- `/present`: the presentation view, for the big screen. Exactly what `/participate` shows, start screen
  included (browsers only play sound after a tap), but connected as a `viewer`: the room sends it views,
  never counts it under Connected or Ready, and ignores anything it sends. Both pages use `ArrivalFlow`.

## Layout

| Path | What it is |
| --- | --- |
| `src/room/arrivalRoom.ts` | The room as a pure reducer: join, ready, leave, threshold, data source, phase, reset demo, and the simulation's start, tick and cancel |
| `src/room/protocol.ts` | Socket messages, validated at the boundary by `parse*` functions |
| `src/simulation/arrivalSchedule.ts` | When each simulated person arrives, from a seed, a count, a window and a shape |
| `src/participant/` | `ArrivalCanvas` and its visuals (`visualLook.ts`), the `ArrivalSound` interface (and `noteCue`, what it does at each stage), `DeepNote` (the Web Audio graph), the finale's timings (`finale.ts`) and the activity placeholder |
| `src/participant/soundscape/` | Sound programs: recordings layered by fill, authored as JSON (`jungle.json`), and `Soundscape`, which plays one |
| `src/hooks/effects/usePlayback.ts` | What the phone shows (arriving, climb, finale, activity) and the count on screen, from the room's phase and `finales` |
| `src/hooks/effects/useArrivalSound.ts` | Drives the room's sound (`DeepNote` or a `Soundscape`) from the stage and fill |
| `scripts/jungle/` | `build.py`, which fetches the jungle's recordings and builds its audio files (see [Sound programs](#sound-programs)) |
| `src/demo/` | `/demo`'s panels |
| `worker/ArrivalRoom.ts` | Thin `Agent`: socket events in, `setState`, views and snapshots out, and one timer for the next simulated arrival |

## Simulated arrivals run in the room

Matchmaking's simulated participants are sockets the demo page opens. Here the room runs them: a run
is a seed, a start time and a plan, so every arrival's time is fixed, and the Agent only needs a timer
for the next one. They keep arriving with `/demo` closed, a run of hundreds costs no sockets, and after a
restart `onStart` counts in whoever's time has passed and carries on.

## Sound programs

A sound program (see `src/participant/soundscape/soundProgram.ts`) keys everything to the fill, from
0 (empty) to 1 (threshold), not to time, since a room can sit half full for minutes:

- **layers** loop for as long as it plays, each at a level (dB) that follows a curve of `[fill, dB]` points;
- **calls** are one-shots scattered at random, more often, louder and closer as the room fills;
- **cues** play once as the fill rises past their point (the jungle's distant thunder, at about half);
- the **finale** plays its hit, silences everything but the layers marked `outlastsFinale`, and starts
  its tail, which hold for `SUSTAIN_MS` and fade over `FADE_OUT_S` with them, as the deep note does.

The jungle's files are in `public/sounds/jungle/` (gitignored), cut from Wikimedia Commons recordings
(CC0, CC BY and CC BY-SA). To rebuild them, run `uv run examples/005-arrivals/scripts/jungle/build.py`
from the repo root: it fetches the recordings, cuts the calls and builds the MP3s, and prints the page
of any recording Commons won't hand over, to download by hand. It does nothing when they're already up to date. Every production
build (`pnpm build`, `pnpm preview`, deploys) runs it first (see `buildSounds.ts` and `jungleSounds.ts`), and fails if it
can't, so a deploy never ships a silent jungle; `pnpm dev` doesn't, so run it once before trying the jungle in dev.
[`scripts/jungle/CREDITS.md`](scripts/jungle/CREDITS.md) credits each recording, its license, and the
changes made; `/demo` links to it in its footer. They load only when a phone plays the jungle, and the offline cache leaves them out.

See [`000-template`](../000-template) for the scripts.
