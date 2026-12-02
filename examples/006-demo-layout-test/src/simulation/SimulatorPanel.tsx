import { Button, Input } from '@cloudflare/kumo';
import { PlayIcon, StopIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import type { Simulation } from './useSimulation.ts';

const MAX_SIMS = 200;

/** How many sims to bring in, and Start/Stop. The sims themselves live with the page, not this panel. */
export function SimulatorPanel({ simulation }: { simulation: Simulation }) {
  const [size, setSize] = useState(10);
  const valid = Number.isInteger(size) && size >= 1 && size <= MAX_SIMS;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-kumo-subtle">Simulated people join the room and tap at random until you stop them.</p>
      <div className="flex items-end gap-2">
        <Input
          disabled={simulation.running}
          error={valid ? undefined : `1 to ${MAX_SIMS}`}
          inputMode="numeric"
          label="People"
          max={MAX_SIMS}
          min={1}
          onChange={(event) => setSize(Number(event.target.value))}
          type="number"
          value={String(size)}
        />
        {simulation.running ? (
          <Button icon={StopIcon} onClick={simulation.stop} variant="secondary">
            Stop
          </Button>
        ) : (
          <Button disabled={!valid} icon={PlayIcon} onClick={() => simulation.start(size)} variant="primary">
            Start
          </Button>
        )}
      </div>
      {simulation.running && <p className="text-sm">{`${simulation.size} simulated ${simulation.size === 1 ? 'person' : 'people'} tapping.`}</p>}
    </div>
  );
}
