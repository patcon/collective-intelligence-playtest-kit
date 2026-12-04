import { Button } from '@cloudflare/kumo';
import { ArrowCounterClockwiseIcon, EyeClosedIcon, EyeIcon } from '@phosphor-icons/react';
import { ColorModeToggle, EmceeLayout, PreviewSheet } from '@playtest-kit/ui';
import { tallyRoom } from '../room/client.ts';
import { useState } from 'react';
import { ROOM } from '../room/protocol.ts';
import { useTally } from '../room/useTally.ts';
import { PageLoading } from './PageLoading.tsx';
import { ParticipantView } from './ParticipantView.tsx';
import { TallyList } from './TallyList.tsx';

const { RoomProvider, useRoomSend } = tallyRoom;

/** What the emcee can share: a participant's page (shown first), the room's shared screen, and this page. */
const SHARE_PAGES = [
  { label: 'Participate', path: '/participate' },
  { label: 'Presentation', path: '/present' },
  { label: 'Emcee', path: '/emcee' },
].map(({ label, path }) => ({ label, url: new URL(path, window.location.origin).href }));

function Tallies() {
  const send = useRoomSend();
  const people = useTally();
  if (!people) {
    return <PageLoading />;
  }
  const total = people.reduce((sum, tally) => sum + tally.count, 0);
  return (
    <>
      <div className="flex items-baseline justify-between">
        <p className="text-sm text-kumo-subtle">{`${people.filter((t) => t.connected).length} here`}</p>
        <p className="text-2xl font-semibold tabular-nums">{`${total} taps`}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <TallyList people={people} />
      </div>
      <Button icon={ArrowCounterClockwiseIcon} onClick={() => send({ type: 'reset' })} variant="secondary">
        Reset
      </Button>
    </>
  );
}

/**
 * A button sliding a participant's view in over the emcee's, to see what they see: the view itself,
 * with its own connection to the room, not a page in a frame. It starts lurking, only looking on; the
 * sheet's eye toggle has the emcee join as a participant (visible) and back, and the button's eye follows.
 */
function Preview() {
  const [seen, setSeen] = useState(false);
  return (
    <PreviewSheet
      onSeenChange={setSeen}
      seen={seen}
      trigger={(props) => (
        <Button {...props} icon={seen ? EyeIcon : EyeClosedIcon} size="sm" variant="secondary">
          Preview
        </Button>
      )}
    >
      <ParticipantView inPreview readOnly={!seen} />
    </PreviewSheet>
  );
}

/**
 * `/emcee`: everyone's taps at a glance, a reset, the light/dark/auto toggle, and a Preview of a
 * participant's view.
 */
export function Emcee() {
  return (
    <RoomProvider role="host" room={ROOM}>
      <EmceeScreen />
    </RoomProvider>
  );
}

/** The page inside the room, so its header's dot can follow the connection. */
function EmceeScreen() {
  return (
    <EmceeLayout
      actions={
        <>
          <Preview />
          <ColorModeToggle />
        </>
      }
      sharePages={SHARE_PAGES}
      status={tallyRoom.useRoomStatus()}
      title="Emcee"
    >
      <main className="flex min-h-0 flex-1 flex-col gap-3 p-4">
        <Tallies />
      </main>
    </EmceeLayout>
  );
}
