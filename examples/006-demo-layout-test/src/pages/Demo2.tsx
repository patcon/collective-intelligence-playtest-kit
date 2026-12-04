import { ToolDrawerDemoShell } from '@playtest-kit/ui';
import { ROOM } from '../room/protocol.ts';
import { useSimulation } from '../simulation/useSimulation.ts';
import { demoInfo, demoTools } from './demoContent.tsx';

/**
 * `/demo2`: the second take on the demo shell. On a phone, `/emcee2` fills the screen, previewing the
 * participant's page itself, with the simulator in a drawer at the bottom. On desktop, a phone of
 * `/emcee2` beside the simulator, switching to a participant's (`/participate`) and the room's shared
 * page (`/present`) on a projection screen.
 */
export function Demo2() {
  const simulation = useSimulation(ROOM);
  return <ToolDrawerDemoShell emcee="/emcee2" info={demoInfo} participate="/participate" present="/present" tools={demoTools(simulation)} />;
}
