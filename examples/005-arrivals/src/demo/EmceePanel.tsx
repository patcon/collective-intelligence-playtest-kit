import { Meter, Select, Surface, Switch } from '@cloudflare/kumo';
import { isDataSource, isSound, isVisual, LIMITS } from '../room/protocol.ts';
import type { DataSource, HostMessage, RoomSnapshot, Sound, Visual } from '../room/protocol.ts';
import { NumberField } from './NumberField.tsx';
import { PhaseStepper } from './PhaseStepper.tsx';
import { PlannedSelect } from './PlannedSelect.tsx';

const SOURCE_ITEMS: ReadonlyArray<{ label: string; value: DataSource }> = [
  { label: 'Participants: Connected', value: 'connected' },
  { label: 'Participants: Ready', value: 'ready' },
];

/** A map rather than a list, since only a map lets an item be disabled: Orchestra Tuning is still to come. */
const SOUND_ITEMS: Record<Sound | 'orchestraTuning', string | { label: string; disabled: true }> = {
  deepNote: 'THX Deep Note',
  jungle: 'Jungle',
  orchestraTuning: { disabled: true, label: 'Orchestra Tuning' },
};

const VISUAL_ITEMS: Record<Visual, string> = {
  darkToLight: 'Dark to Light',
  sundownLightning: 'Sundown Lightning',
};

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
 * so does Back onto a full room, which plays the finale again on every phone. The
 * count source picks which phones count: every one with the page open, or only those that tapped Ready.
 * The audio is what phones play as the room fills: the deep note, or the jungle building to a thunderclap.
 * The visual is what their screens do: black to white, or sundown into night, struck by lightning at the
 * thunderclap (it goes with the jungle, but either visual plays with either audio).
 * Sound before first join has phones play its opening, quietly, while the room is empty.
 * Sound dispersal and Haptic are still to come (see TODO.md): they show what phones do today, with the rest disabled.
 * Show numbers puts the count over the threshold on every screen (phones and `/present`); off, they show only the colour.
 */
export function EmceePanel({ snapshot, send }: EmceePanelProps) {
  return (
    <Surface className="flex flex-col gap-4 rounded-lg p-5">
      <h2 className="text-lg font-semibold">Admin</h2>
      <PhaseStepper onGo={(phase) => send({ phase, type: 'phase' })} phase={snapshot.phase} />
      <Count snapshot={snapshot} />
      <Select
        className="w-full"
        items={SOURCE_ITEMS}
        label="Count source"
        onValueChange={(source) => isDataSource(source) && send({ source, type: 'source' })}
        value={snapshot.source}
      />
      <NumberField
        description="Reaching it moves the room on to Activity."
        label="Threshold"
        max={LIMITS.threshold.max}
        min={LIMITS.threshold.min}
        onChange={(threshold) => send({ threshold, type: 'threshold' })}
        value={snapshot.threshold}
      />
      <Select
        className="w-full"
        items={SOUND_ITEMS}
        label="Audio"
        onValueChange={(sound) => isSound(sound) && send({ sound, type: 'sound' })}
        value={snapshot.sound}
      />
      <Switch
        checked={snapshot.soundBeforeJoin}
        label="Sound before first join"
        onCheckedChange={(soundBeforeJoin) => send({ soundBeforeJoin, type: 'soundBeforeJoin' })}
      />
      <PlannedSelect current="All phones" label="Sound dispersal" planned={['No phones', 'Distributed']} />
      <Select
        className="w-full"
        items={VISUAL_ITEMS}
        label="Visual"
        onValueChange={(visual) => isVisual(visual) && send({ type: 'visual', visual })}
        value={snapshot.visual}
      />
      <Switch
        checked={snapshot.showNumbers}
        label="Show numbers"
        onCheckedChange={(showNumbers) => send({ showNumbers, type: 'showNumbers' })}
      />
      <PlannedSelect current="None" label="Haptic" planned={['Strength increasing', 'Rate increasing']} />
    </Surface>
  );
}
