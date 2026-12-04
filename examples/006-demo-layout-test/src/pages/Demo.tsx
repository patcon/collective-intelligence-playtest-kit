import { DemoShell, DemoShellToolDrawer } from '@playtest-kit/ui';
import { ROOM } from '../room/protocol.ts';
import { useSimulation } from '../simulation/useSimulation.ts';
import { demoInfo, demoTools } from './demoContent.tsx';
import { demoVariantFrom } from './demoVariant.ts';

/**
 * `/demo`: the emcee's and a participant's pages in a demo shell, and on desktop the room's shared page
 * (`/present`) on a projection screen, with a simulator beside them. `?variant=` picks the shell, which
 * only differs on a phone: `tabs` (`DemoShell`) puts the emcee's page and the tools in tabs, with a
 * participant's page in a drawer; `tool-drawer` (`DemoShellToolDrawer`) fills the screen with `/emcee2`,
 * previewing the participant's page itself, with the tools in a drawer at the bottom.
 * The sims belong to this page, so they keep tapping whichever screen is showing.
 */
export function Demo() {
  const simulation = useSimulation(ROOM);
  const tools = demoTools(simulation);
  return demoVariantFrom(window.location.search) === 'tool-drawer' ? (
    <DemoShellToolDrawer emcee="/emcee2" info={demoInfo} participant="/participate" presentation="/present" tools={tools} />
  ) : (
    <DemoShell emcee="/emcee" info={demoInfo} participant="/participate" presentation="/present" tools={tools} />
  );
}
