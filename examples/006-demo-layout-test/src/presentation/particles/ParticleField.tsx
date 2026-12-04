import { useRef } from 'react';
import type { Tally } from '../../room/protocol.ts';
import { useParticleWorld } from './useParticleWorld.ts';

/**
 * The tap counter's own view of the room: a particle for each person here, flying in as they join,
 * pulsing as they tap, and off the screen as they leave. No names, counts or totals.
 */
export function ParticleField({ people }: { people: ReadonlyArray<Tally> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useParticleWorld(canvas, people);
  return <canvas aria-label={`${people.filter((t) => t.connected).length} people here, as particles`} className="block size-full text-kumo-brand" ref={canvas} role="img" />;
}
