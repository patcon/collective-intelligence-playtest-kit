import { Select, Surface, Switch } from '@cloudflare/kumo';
import { isDataSource, isSound, isVisual } from '../room/protocol.ts';
import type { DataSource, HostMessage, RoomSnapshot, Sound, Visual } from '../room/protocol.ts';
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

interface ConfigurationPanelProps {
  snapshot: RoomSnapshot;
  send: (msg: HostMessage) => void;
}

/**
 * Setting up the room (running it is `EmceePanel`'s). The count source picks which phones count: every
 * one with the page open, or only those that tapped Ready.
 * The audio is what phones play as the room fills: the deep note, or the jungle building to a thunderclap.
 * The visual is what their screens do: black to white, or sundown into night, struck by lightning at the
 * thunderclap (it goes with the jungle, but either visual plays with either audio).
 * Sound before first join has phones play its opening, quietly, while the room is empty.
 * Sound dispersal and Haptic are still to come (see TODO.md): they show what phones do today, with the rest disabled.
 * Show numbers puts the count over the threshold on every screen (phones and `/present`); off, they show only the colour.
 */
export function ConfigurationPanel({ snapshot, send }: ConfigurationPanelProps) {
  return (
    <Surface className="flex flex-col gap-4 rounded-lg p-5">
      <h2 className="text-lg font-semibold">Configuration</h2>
      {/* Across the page, in columns: counting, then what phones play, show, and do. */}
      <div className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          className="w-full"
          items={SOURCE_ITEMS}
          label="Count source"
          onValueChange={(source) => isDataSource(source) && send({ source, type: 'source' })}
          value={snapshot.source}
        />
        <div className="flex flex-col gap-4">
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
        </div>
        <div className="flex flex-col gap-4">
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
        </div>
        <PlannedSelect current="None" label="Haptic" planned={['Strength increasing', 'Rate increasing']} />
      </div>
    </Surface>
  );
}
