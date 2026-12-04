import { DemoShell, demoLayoutsFrom } from '@playtest-kit/ui';
import { ROOM } from '../room/protocol.ts';
import { useSimulation } from '../simulation/useSimulation.ts';
import { demoInfo, demoTools } from './demoContent.tsx';

/**
 * `/demo`: the emcee's and a participant's pages in the demo shell, and on desktop the room's shared
 * page (`/present`) on a projection screen, with a simulator beside them. `?mobile=` picks the shell's
 * phone layout: `tabs` puts the emcee's page and the tools in tabs, with a participant's page in a
 * drawer; `tool-drawer` fills the screen with `/emcee2`, previewing the participant's page itself,
 * with the tools in a drawer at the bottom. `?desktop=` picks how the devices show on desktop.
 * The sims belong to this page, so they keep tapping whichever screen is showing.
 */
export function Demo() {
  const simulation = useSimulation(ROOM);
  const tools = demoTools(simulation);
  const { mobile } = demoLayoutsFrom(window.location.search);
  return mobile === 'tool-drawer' ? (
    <DemoShell emcee="/emcee2" info={demoInfo} mobileLayout="tool-drawer" participant="/participate" presentation="/present" tools={tools} />
  ) : (
    <DemoShell emcee="/emcee" info={demoInfo} participant="/participate" presentation="/present" tools={tools} />
  );
}
