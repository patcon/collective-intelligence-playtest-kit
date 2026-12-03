import { Tabs } from '@base-ui/react/tabs';
import type { DemoShellProps } from '../types.ts';
import { ColorModeButton } from './ColorModeButton.tsx';
import { InfoDialog } from './InfoDialog.tsx';
import { ParticipateDrawer } from './ParticipateDrawer.tsx';
import { RouteFrame } from './RouteFrame.tsx';
import { ScreenPanel, ScreenTabList } from './ScreenTabs.tsx';

const EMCEE = 'emcee';

/**
 * The demo on a phone: the emcee's page fills the screen, with a thin row of tabs above it for any
 * tools and a strip below it opening the participant's page in a drawer. Every screen stays mounted.
 */
export function MobileDemo({ info, emcee, participate, tools = [] }: DemoShellProps) {
  const screens = [{ id: EMCEE, label: 'Emcee' }, ...tools];
  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <Tabs.Root className="flex min-h-0 flex-1 flex-col" defaultValue={EMCEE}>
        <ScreenTabList screens={screens}>
          <ColorModeButton />
          <InfoDialog info={info} />
        </ScreenTabList>
        <ScreenPanel className="min-h-0 flex-1" id={EMCEE}>
          <RouteFrame src={emcee} title="Emcee view" />
        </ScreenPanel>
        {tools.map((tool) => (
          <ScreenPanel className="min-h-0 flex-1 overflow-y-auto p-4" id={tool.id} key={tool.id}>
            {tool.content}
          </ScreenPanel>
        ))}
      </Tabs.Root>
      <ParticipateDrawer src={participate} />
    </div>
  );
}
