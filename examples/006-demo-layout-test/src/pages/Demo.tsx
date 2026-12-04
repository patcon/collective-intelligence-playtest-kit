import { DemoShell } from '@playtest-kit/ui';
import { ROOM } from '../room/protocol.ts';
import { useSimulation } from '../simulation/useSimulation.ts';
import { demoInfo, demoTools } from './demoContent.tsx';

/**
 * `/demo`: the emcee's and a participant's pages in the demo shell, and on desktop the room's shared
 * page (`/present`) on a projection screen, with a simulator beside them.
 * The sims belong to this page, so they keep tapping whichever screen is showing.
 */
export function Demo() {
  const simulation = useSimulation(ROOM);
  return <DemoShell emcee="/emcee" info={demoInfo} participate="/participate" present="/present" tools={demoTools(simulation)} />;
}
