import { ParticipantView } from '../pages/ParticipantView.tsx';
import { DEFAULT_PRESENTATION_MODE } from '../room/presentationMode.ts';
import type { PresentationMode } from '../room/presentationMode.ts';
import { PresentationText } from './PresentationText.tsx';

/** Until the particles are drawn: says what will be here. */
function ParticlesStandIn() {
  return <p className="flex size-full items-center justify-center text-2xl text-kumo-subtle">Particles</p>;
}

/**
 * What the room's shared screen shows in `mode`, filling what holds it. Told no mode, it names the
 * activity, the one view every activity has.
 */
export function Presentation({ mode = DEFAULT_PRESENTATION_MODE }: { mode?: PresentationMode }) {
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
      return <ParticlesStandIn />;
  }
}
