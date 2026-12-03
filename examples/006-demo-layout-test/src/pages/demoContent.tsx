import { ExampleHeader } from '@playtest-kit/ui';
import type { DemoTool } from '@playtest-kit/ui';
import { PuzzlePieceIcon, RobotIcon } from '@phosphor-icons/react';
import { SimulatorPanel } from '../simulation/SimulatorPanel.tsx';
import type { Simulation } from '../simulation/useSimulation.ts';

/** The title and description, shared by both demo pages. */
export const demoInfo = (
  <ExampleHeader example="006-demo-layout-test" title="Demo layout test">
    A tap counter, as a stand-in, for trying out how a demo shows the emcee’s and participants’ phones together. Tap on the participant’s
    phone and watch the emcee’s tally.
  </ExampleHeader>
);

/** A stand-in second tool, so the shells can be seen with more than one (tabs, in the drawer). */
const placeholder = (
  <p className="text-sm text-kumo-subtle">
    A placeholder, standing in for another tool a demo might bring, such as a script for the emcee or a reset for the whole room.
  </p>
);

/** The demo's tools, given the page's simulation (which outlives the tool's screen). */
export function demoTools(simulation: Simulation): Array<DemoTool> {
  return [
    { content: <SimulatorPanel simulation={simulation} />, icon: <RobotIcon />, id: 'simulator', label: 'Simulator' },
    { content: placeholder, icon: <PuzzlePieceIcon />, id: 'placeholder', label: 'Placeholder' },
  ];
}
