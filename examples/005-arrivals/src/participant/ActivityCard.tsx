import { Surface } from '@cloudflare/kumo';
import { ACTIVITY_FADE_IN_MS } from '../room/arrivalRoom.ts';

/** Stands in for whatever the room gathers for, which this demo doesn't have. Fades in over what's behind it. */
export function ActivityCard() {
  return (
    <main
      className="fixed inset-0 grid animate-fade-in place-items-center bg-kumo-base p-6 motion-reduce:animate-none"
      style={{ animationDuration: `${ACTIVITY_FADE_IN_MS}ms` }}
    >
      <Surface className="flex w-full max-w-sm flex-col items-center gap-3 rounded-lg border border-dashed border-kumo-line p-6 text-center">
        <p className="text-xs font-medium tracking-wide text-kumo-subtle uppercase">Placeholder</p>
        <h2 className="text-2xl font-semibold">Activity</h2>
        <p className="text-kumo-subtle">Everyone&rsquo;s here. This is where the activity the room gathered for would begin.</p>
      </Surface>
    </main>
  );
}
