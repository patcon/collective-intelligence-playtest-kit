import { DemoShell, ExampleHeader } from '@playtest-kit/ui';
import { ROOM } from '../room/protocol.ts';
import { SimulatorPanel } from '../simulation/SimulatorPanel.tsx';
import { useSimulation } from '../simulation/useSimulation.ts';

/**
 * `/demo`: the emcee's and a participant's pages in the demo shell, with a simulator beside them.
 * The sims belong to this page, so they keep tapping whichever screen is showing.
 */
export function Demo() {
  const simulation = useSimulation(ROOM);
  return (
    <DemoShell
      emcee="/emcee"
      info={
        <ExampleHeader example="006-demo-layout-test" title="Demo layout test">
          A tap counter, as a stand-in, for trying out how a demo shows the emcee’s and participants’ phones together. Tap on the
          participant’s phone and watch the emcee’s tally.
        </ExampleHeader>
      }
      participate="/participate"
      tools={[{ content: <SimulatorPanel simulation={simulation} />, id: 'simulator', label: 'Simulator' }]}
    />
  );
}
