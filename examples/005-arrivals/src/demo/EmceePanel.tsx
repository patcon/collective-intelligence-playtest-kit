import { Meter, Surface } from '@cloudflare/kumo';
import { LIMITS } from '../room/protocol.ts';
import type { HostMessage, RoomSnapshot } from '../room/protocol.ts';
import { NumberField } from './NumberField.tsx';
import { PhaseStepper } from './PhaseStepper.tsx';

interface EmceePanelProps {
  snapshot: RoomSnapshot;
  send: (msg: HostMessage) => void;
}

function Count({ snapshot }: { snapshot: RoomSnapshot }) {
  const simulated = snapshot.sim?.arrived ?? 0;
  const phones = snapshot[snapshot.source];
  const count = phones + simulated;
  return (
    <Meter
      customValue={`${count} of ${snapshot.threshold}`}
      label={`${phones} ${snapshot.source} ${phones === 1 ? 'phone' : 'phones'} · ${simulated} simulated`}
      max={snapshot.threshold}
      value={Math.min(count, snapshot.threshold)}
    />
  );
}

/**
 * Running the room: the emcee's steps, Arriving then Activity (see `PhaseStepper`), then how many have
 * arrived against the threshold. Reaching the threshold moves the room on to Activity by itself, and
 * so does Back onto a full room, which plays the finale again on every phone.
 */
export function EmceePanel({ snapshot, send }: EmceePanelProps) {
  return (
    <Surface className="flex flex-col gap-4 rounded-lg p-5">
      <h2 className="text-lg font-semibold">Emcee interface</h2>
      <PhaseStepper onGo={(phase) => send({ phase, type: 'phase' })} phase={snapshot.phase} />
      <Count snapshot={snapshot} />
      <NumberField
        description="Reaching it moves the room on to Activity."
        label="Threshold"
        max={LIMITS.threshold.max}
        min={LIMITS.threshold.min}
        onChange={(threshold) => send({ threshold, type: 'threshold' })}
        value={snapshot.threshold}
      />
    </Surface>
  );
}
