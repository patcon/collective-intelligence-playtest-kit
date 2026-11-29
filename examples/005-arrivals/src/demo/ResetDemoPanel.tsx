import { Button, Surface } from '@cloudflare/kumo';
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import type { HostMessage } from '../room/protocol.ts';

/** Back to the start: the room to Arriving, and any simulation cancelled. Phones stay connected and counted. */
export function ResetDemoPanel({ send }: { send: (msg: HostMessage) => void }) {
  return (
    <Surface className="flex flex-wrap items-center gap-4 rounded-lg p-5">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="text-lg font-semibold">Reset demo</h2>
        <p className="text-sm text-kumo-subtle">Back to Arriving, with any simulated arrivals cancelled. Phones stay in the room.</p>
      </div>
      <Button icon={ArrowCounterClockwiseIcon} onClick={() => send({ type: 'resetDemo' })} variant="destructive">
        Reset demo
      </Button>
    </Surface>
  );
}
