import { Button, Meter, Select, Surface } from '@cloudflare/kumo';
import { PlayIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { LIMITS } from '../room/protocol.ts';
import type { HostMessage, SimPlan, SimRun } from '../room/protocol.ts';
import { ARRIVAL_SHAPES, isArrivalShape, SHAPE_LABELS } from '../simulation/arrivalSchedule.ts';
import { NumberField } from './NumberField.tsx';

const SHAPE_ITEMS = ARRIVAL_SHAPES.map((shape) => ({ label: SHAPE_LABELS[shape], value: shape }));

const DEFAULT_PLAN: SimPlan = { durationMs: 20_000, people: 30, shape: 'bell' };

interface SimulationPanelProps {
  sim: SimRun | null;
  send: (msg: HostMessage) => void;
}

/**
 * Simulated people arriving: how many, over how long, and in what shape. The room times each
 * arrival, so they keep coming with this page closed. Start begins a fresh run; Reset takes them all away.
 */
export function SimulationPanel({ sim, send }: SimulationPanelProps) {
  const [plan, setPlan] = useState<SimPlan>(DEFAULT_PLAN);
  return (
    <Surface className="flex flex-col gap-4 rounded-lg p-5">
      <h2 className="text-lg font-semibold">Simulate arrivals</h2>
      <div className="grid grid-cols-2 gap-3">
        <NumberField
          label="People"
          max={LIMITS.people.max}
          min={LIMITS.people.min}
          onChange={(people) => setPlan({ ...plan, people })}
          value={plan.people}
        />
        <NumberField
          label="Over (seconds)"
          max={LIMITS.durationS.max}
          min={LIMITS.durationS.min}
          onChange={(seconds) => setPlan({ ...plan, durationMs: seconds * 1000 })}
          value={plan.durationMs / 1000}
        />
      </div>
      <Select
        className="w-full"
        items={SHAPE_ITEMS}
        label="Shape"
        onValueChange={(shape) => isArrivalShape(shape) && setPlan({ ...plan, shape })}
        value={plan.shape}
      />
      {sim && <Meter customValue={`${sim.arrived} of ${sim.people}`} label="Simulated arrivals" max={sim.people} value={sim.arrived} />}
      <div className="flex gap-2">
        <Button className="flex-1" icon={PlayIcon} onClick={() => send({ plan, type: 'simStart' })} variant="primary">
          {sim ? 'Start again' : 'Start'}
        </Button>
        <Button disabled={!sim} onClick={() => send({ type: 'simReset' })} variant="secondary">
          Reset
        </Button>
      </div>
    </Surface>
  );
}
