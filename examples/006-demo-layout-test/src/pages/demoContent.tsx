import { ExampleHeader } from '@playtest-kit/ui';
import type { DemoTool } from '@playtest-kit/ui';
import { ProjectorScreenIcon, RobotIcon } from '@phosphor-icons/react';
import { PresentationPanel } from '../presentation/PresentationPanel.tsx';
import { SimulatorPanel } from '../simulation/SimulatorPanel.tsx';
import type { Simulation } from '../simulation/useSimulation.ts';

/** This demo's page, to share as a QR code from its header. */
const DEMO_URL = new URL('/demo', window.location.origin).href;

/** The title and description, shared by both demo pages. */
export const demoInfo = (
  <ExampleHeader example="006-demo-layout-test" shareUrl={DEMO_URL} title="Demo layout test">
    A tap counter, as a stand-in, for trying out how a demo shows the emcee’s and participants’ phones together. Tap on the participant’s
    phone and watch the emcee’s tally.
  </ExampleHeader>
);

/** The demo's tools, given the page's simulation (which outlives the tool's screen). */
export function demoTools(simulation: Simulation): Array<DemoTool> {
  return [
    { content: <SimulatorPanel simulation={simulation} />, icon: <RobotIcon />, id: 'simulator', label: 'Simulator' },
    { content: <PresentationPanel />, icon: <ProjectorScreenIcon />, id: 'presentation', label: 'Presentation' },
  ];
}
