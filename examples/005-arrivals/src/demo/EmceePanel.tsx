import { Badge, Button, Meter, Surface } from '@cloudflare/kumo';
import { ArrowCounterClockwiseIcon, CaretLeftIcon } from '@phosphor-icons/react';
import { LIMITS } from '../room/protocol.ts';
import type { HostMessage, Phase, RoomSnapshot } from '../room/protocol.ts';
import { NumberField } from './NumberField.tsx';

/** Each phase's badge, what Next does from it (null: nowhere further), and what Back goes to. */
const STEPS: Record<Phase, { badge: string; variant: 'secondary' | 'primary' | 'beta'; next: string | null; back: string }> = {
  activity: { back: 'Back to arrived', badge: 'Activity', next: null, variant: 'beta' },
  arrived: { back: 'Back to arriving', badge: 'Arrived', next: 'Start activity', variant: 'primary' },
  arriving: { back: 'Back', badge: 'Arriving', next: "Everyone's here", variant: 'secondary' },
};

interface EmceePanelProps {
  snapshot: RoomSnapshot;
  send: (msg: HostMessage) => void;
}

function Count({ snapshot }: { snapshot: RoomSnapshot }) {
  const simulated = snapshot.sim?.arrived ?? 0;
  const count = snapshot.phones + simulated;
  return (
    <Meter
      customValue={`${count} of ${snapshot.threshold}`}
      label={`${snapshot.phones} ${snapshot.phones === 1 ? 'phone' : 'phones'} · ${simulated} simulated`}
      max={snapshot.threshold}
      value={Math.min(count, snapshot.threshold)}
    />
  );
}

/**
 * Running the room: how many have arrived against the threshold, and the emcee's steps through
 * Arriving, Arrived and Activity. Reaching the threshold moves the room to Arrived by itself, and
 * the end of the finale moves it on to Activity; Next gets to either early. Restart goes back to the start without touching the simulation.
 */
export function EmceePanel({ snapshot, send }: EmceePanelProps) {
  const step = STEPS[snapshot.phase];
  return (
    <Surface className="flex flex-col gap-4 rounded-lg p-5">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">Emcee</h2>
        <Badge variant={step.variant}>{step.badge}</Badge>
        <Button className="ml-auto" icon={ArrowCounterClockwiseIcon} onClick={() => send({ type: 'restart' })} size="xs" variant="secondary">
          Restart
        </Button>
      </div>
      <Count snapshot={snapshot} />
      <NumberField
        description="Reaching it moves the room on to Arrived."
        label="Threshold"
        max={LIMITS.threshold.max}
        min={LIMITS.threshold.min}
        onChange={(threshold) => send({ threshold, type: 'threshold' })}
        value={snapshot.threshold}
      />
      <div className="flex gap-2">
        <Button
          aria-label={step.back}
          disabled={snapshot.phase === 'arriving'}
          icon={CaretLeftIcon}
          onClick={() => send({ type: 'back' })}
          shape="square"
          size="lg"
          variant="secondary"
        />
        <Button className="flex-1" disabled={step.next === null} onClick={() => send({ type: 'next' })} size="lg" variant="primary">
          {step.next ?? 'Last step'}
        </Button>
      </div>
    </Surface>
  );
}
