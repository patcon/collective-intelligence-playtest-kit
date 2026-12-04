import { Loader, Radio } from '@cloudflare/kumo';
import { NewTabLink } from '@playtest-kit/ui';
import { useState } from 'react';
import { tallyRoom } from '../room/client.ts';
import { isPresentationMode } from '../room/presentationMode.ts';
import type { PresentationMode } from '../room/presentationMode.ts';
import { ROOM } from '../room/protocol.ts';

const { RoomProvider, useRoomMessages, useRoomSend } = tallyRoom;

const MODES: ReadonlyArray<{ mode: PresentationMode; label: string; description: string }> = [
  { description: 'The activity’s name, large, so people know where they are.', label: 'Text (wayfinding)', mode: 'text-wayfinding' },
  { description: 'A participant’s screen, as they see it, without taking part.', label: 'Read-only participant', mode: 'participant-readonly' },
  { description: 'A particle for each person: in on joining, a pulse on each tap, off on leaving.', label: 'Custom: particles', mode: 'particles' },
];

/** The modes, showing the one the room last reported; choosing one asks the room to switch to it. */
function ModePicker() {
  const send = useRoomSend();
  const [mode, setMode] = useState<PresentationMode | null>(null);
  useRoomMessages((msg) => setMode(msg.presentation));
  // Controlled from its first render, which a value of `undefined` wouldn't be: so not until the room says.
  if (!mode) {
    return <Loader />;
  }
  return (
    <Radio.Group
      appearance="card"
      legend="Shows"
      onValueChange={(value) => isPresentationMode(value) && send({ mode: value, type: 'presentation' })}
      value={mode}
    >
      {MODES.map(({ mode: value, label, description }) => (
        <Radio.Item description={description} key={value} label={label} value={value} />
      ))}
    </Radio.Group>
  );
}

/**
 * What the room's shared screen (`/present`) shows. A demo tool, not the emcee's page, so it brings
 * its own connection as the host, wherever the shell puts it.
 */
export function PresentationPanel() {
  return (
    <RoomProvider role="host" room={ROOM}>
      <div className="flex flex-col gap-3">
        <p className="text-sm text-kumo-subtle">
          What the room’s shared screen shows, on a projector or a TV. <NewTabLink href="/present">Open it</NewTabLink>
        </p>
        <ModePicker />
      </div>
    </RoomProvider>
  );
}
