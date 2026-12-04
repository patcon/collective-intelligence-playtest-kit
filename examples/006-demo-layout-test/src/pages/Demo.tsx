import { DemoShell } from '@playtest-kit/ui';
import { ROOM } from '../room/protocol.ts';
import { useSimulation } from '../simulation/useSimulation.ts';
import { demoInfo, demoTools } from './demoContent.tsx';

/**
 * `/demo`: the emcee's and a participant's pages in the demo shell, and on desktop the room's shared
 * page (`/present`) on a projection screen, with a simulator beside them. The shell reads its layouts
 * from the address: `?mobile=` for a phone, where `tool-drawer` (the default) fills the screen with
 * `/emcee`, which previews a participant's view itself, and `tabs` puts it and the tools in tabs,
 * with a participant's page in a drawer; `?desktop=` for how the devices show on desktop.
 * The sims belong to this page, so they keep tapping whichever screen is showing.
 */
export function Demo() {
  const simulation = useSimulation(ROOM);
  return <DemoShell emcee="/emcee" info={demoInfo} participant="/participate" presentation="/present" tools={demoTools(simulation)} />;
}
