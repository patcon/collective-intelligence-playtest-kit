import { ParticipantView } from '../pages/ParticipantView.tsx';
import { DEFAULT_PRESENTATION_MODE } from '../room/presentationMode.ts';
import type { PresentationMode } from '../room/presentationMode.ts';
import type { Tally } from '../room/protocol.ts';
import { ParticleField } from './particles/ParticleField.tsx';
import { PresentationText } from './PresentationText.tsx';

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
      return <ParticleField people={people} />;
  }
}
