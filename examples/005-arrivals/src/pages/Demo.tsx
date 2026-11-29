import { Loader } from '@cloudflare/kumo';
import { NewTabLink, RoomStatusBadge } from '@playtest-kit/ui';
import { useState } from 'react';
import { ConfigurationPanel } from '../demo/ConfigurationPanel.tsx';
import { EmceePanel } from '../demo/EmceePanel.tsx';
import { JoinPanel } from '../demo/JoinPanel.tsx';
import { PresentPanel } from '../demo/PresentPanel.tsx';
import { ResetDemoPanel } from '../demo/ResetDemoPanel.tsx';
import { SimulationPanel } from '../demo/SimulationPanel.tsx';
import { hostRoom } from '../room/client.ts';
import type { RoomSnapshot } from '../room/protocol.ts';

const { RoomProvider, useRoomMessages, useRoomSend, useRoomStatus } = hostRoom;

/** Who made the jungle's recordings, and under what licenses: the credits their CC BY and BY-SA licenses ask for. */
const JUNGLE_CREDITS_URL = 'https://github.com/patcon/collective-intelligence-playtest-kit/blob/main/examples/005-arrivals/scripts/jungle/CREDITS.md';

function HostView() {
  const status = useRoomStatus();
  const send = useRoomSend();
  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  useRoomMessages((msg) => setSnapshot(msg.snapshot));

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-4 p-4">
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold">Arrivals</h1>
          <RoomStatusBadge status={status} />
        </div>
        <p className="max-w-2xl text-sm text-kumo-subtle">
          An immersive, in-person audiovisual experience, from the moment people first open the page: every phone adds its light and
          sound to the room&rsquo;s as people arrive, building to a finale when the count reaches the threshold.
        </p>
      </header>
      {snapshot ? (
        <div className="grid gap-4 md:grid-cols-3">
          {/* Its own grid, so a taller Join and Present stack beside it grows the emcee's and simulation's row, not Reset demo's. */}
          <div className="grid gap-4 md:col-span-2 md:grid-cols-2 md:grid-rows-[auto_1fr]">
            {/* Over both the emcee's and the simulation's panels, since it resets both. */}
            <div className="md:col-span-2">
              <ResetDemoPanel send={send} />
            </div>
            <EmceePanel send={send} snapshot={snapshot} />
            <SimulationPanel send={send} sim={snapshot.sim} />
          </div>
          {/* Beside them on wide screens; after them on a phone, which runs the room before it shares the link. */}
          <div className="flex flex-col gap-4 md:self-start">
            <JoinPanel />
            <PresentPanel />
          </div>
          <div className="md:col-span-3">
            <ConfigurationPanel send={send} snapshot={snapshot} />
          </div>
        </div>
      ) : (
        <Loader />
      )}
      <footer className="text-sm text-kumo-subtle">
        The jungle sound is made from recordings on Wikimedia Commons, under CC0, CC BY and CC BY-SA licenses:{' '}
        <NewTabLink href={JUNGLE_CREDITS_URL}>credits</NewTabLink>.
      </footer>
    </main>
  );
}

/**
 * `/demo`: the room, as the host running it: the emcee's steps, the configuration, simulated participants, a QR code to join,
 * a link to the presentation view, Reset demo, and the jungle sound's credits.
 */
export function Demo({ room }: { room: string }) {
  return (
    <RoomProvider role="host" room={room}>
      <HostView />
    </RoomProvider>
  );
}
