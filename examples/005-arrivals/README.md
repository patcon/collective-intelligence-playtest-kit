# 005-arrivals

A room-fill canvas: every phone's screen goes from black to white, and thirty tones glide from a
random cluster into one chord (after the THX deep note), as people arrive. When the count reaches
the threshold, the chord lands, holds, and fades. Adapted from the arrival canvas in
`polislike-partykit-reaction-canvas`. Built on the same room pieces as [`002`](../002-matchmaking).

## Pages

- `/` redirects to `/demo`.
- `/demo`: the host, in three panels.
  - **Emcee**: the count against the threshold (phones and simulated people), the threshold itself, and
    Back / Next through Arriving → Arrived → Activity, with Restart to go back to Arriving.
    Reaching the threshold moves the room to Arrived by itself; Next gets there early. Arrived lasts through
    the finale's hold and into its fade (`ARRIVED_MS`), then the room moves on to Activity by itself.
  - **Simulate arrivals**: how many people, over how many seconds, and in what shape (bell, rush, steady).
    Start begins a fresh run; Reset removes every simulated person. It's separate from the emcee's
    steps, so a run can be reset and started again without restarting the room.
  - **Join**: a QR code for `/participate`.
- `/participate`: a start screen whose tap unlocks audio and keeps the screen awake, then the canvas.
  The phone connects as the page loads, so the count is already there when you tap; the tap is what counts it in.
  The finale plays each time the room reaches Arrived. The numbers fade into the white screen first;
  then the activity (a placeholder card) comes in with a short fade while the chord is still fading, and the chord rings out under it.

## Layout

| Path | What it is |
| --- | --- |
| `src/room/arrivalRoom.ts` | The room as a pure reducer: ready, leave, threshold, next, back, restart, and the simulation's start, tick and reset |
| `src/room/protocol.ts` | Socket messages, validated at the boundary by `parse*` functions |
| `src/simulation/arrivalSchedule.ts` | When each simulated person arrives, from a seed, a count, a window and a shape |
| `src/participant/` | `ArrivalCanvas`, `DeepNote` (the Web Audio graph) and the activity placeholder |
| `src/hooks/effects/useDeepNote.ts` | Drives `DeepNote` from the phase and fill |
| `src/demo/` | `/demo`'s panels |
| `worker/ArrivalRoom.ts` | Thin `Agent`: socket events in, `setState`, views and snapshots out, and one timer for the next simulated arrival |

## Simulated arrivals run in the room

Matchmaking's simulated participants are sockets the demo page opens. Here the room runs them: a run
is a seed, a start time and a plan, so every arrival's time is fixed, and the Agent only needs a timer
for the next one. They keep arriving with `/demo` closed, a run of hundreds costs no sockets, and after a
restart `onStart` counts in whoever's time has passed and carries on.

See [`000-template`](../000-template) for the scripts.
