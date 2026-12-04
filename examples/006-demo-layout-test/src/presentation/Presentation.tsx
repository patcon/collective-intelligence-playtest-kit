import { ParticipantView } from '../pages/ParticipantView.tsx';
import { participantCount } from '../pages/participantCount.ts';
import { DEFAULT_PRESENTATION_MODE } from '../room/presentationMode.ts';
import type { PresentationMode } from '../room/presentationMode.ts';
import type { Tally } from '../room/protocol.ts';
import { ParticleField } from './particles/ParticleField.tsx';
import type { ParticleItem } from './particles/particleEvents.ts';
import { PresentationText } from './PresentationText.tsx';

/** The tap counter's particles: one for each person connected, pulsing as they tap. */
function tallyParticles(people: ReadonlyArray<Tally>): Array<ParticleItem> {
  return people.map((tally) => ({ id: tally.id, present: tally.connected, pulses: tally.count }));
}

export interface PresentationProps {
  /** Who's in the room, as it last said. */
  people: ReadonlyArray<Tally>;
  /** What to show. Without one, the activity's name, the one view every activity has. */
  mode?: PresentationMode;
}

/** What the room's shared screen shows in `mode`, filling what holds it. */
export function Presentation({ people, mode = DEFAULT_PRESENTATION_MODE }: PresentationProps) {
  switch (mode) {
    case 'text-wayfinding':
      return <PresentationText />;
    case 'participant-readonly':
      // A phone's screen, at a phone's width, in the middle of a wide one.
      return (
        <div className="mx-auto h-full max-w-md">
          <ParticipantView inPreview readOnly />
        </div>
      );
    case 'particles':
      return <ParticleField items={tallyParticles(people)} label={`${participantCount(people.filter((t) => t.connected).length)}, as particles`} />;
  }
}
