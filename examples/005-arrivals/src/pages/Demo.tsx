import { Loader } from '@cloudflare/kumo';
import { RoomStatusBadge } from '@playtest-kit/ui';
import { useState } from 'react';
import { EmceePanel } from '../demo/EmceePanel.tsx';
import { JoinPanel } from '../demo/JoinPanel.tsx';
import { PresentPanel } from '../demo/PresentPanel.tsx';
import { ResetDemoPanel } from '../demo/ResetDemoPanel.tsx';
import { SimulationPanel } from '../demo/SimulationPanel.tsx';
import { hostRoom } from '../room/client.ts';
import type { RoomSnapshot } from '../room/protocol.ts';

const { RoomProvider, useRoomMessages, useRoomSend, useRoomStatus } = hostRoom;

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
          Every phone&rsquo;s screen brightens, and a chord swells out of a cluster of tones, as people arrive. When the count reaches the
          threshold, the chord lands, holds, and fades.
        </p>
      </header>
      {snapshot ? (
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
          <EmceePanel send={send} snapshot={snapshot} />
          <SimulationPanel send={send} sim={snapshot.sim} />
          <div className="flex flex-col gap-4 md:row-span-2 md:self-start">
            <JoinPanel />
            <PresentPanel />
          </div>
          {/* Under both the emcee's and the simulation's panels, since it resets both. */}
          <div className="md:col-span-2">
            <ResetDemoPanel send={send} />
          </div>
        </div>
      ) : (
        <Loader />
      )}
    </main>
  );
}

/**
 * `/demo`: the room, as the host running it: the emcee's steps, simulated arrivals, a QR code to join,
 * a link to the presentation view, and Reset demo.
 */
export function Demo({ room }: { room: string }) {
  return (
    <RoomProvider role="host" room={room}>
      <HostView />
    </RoomProvider>
  );
}
