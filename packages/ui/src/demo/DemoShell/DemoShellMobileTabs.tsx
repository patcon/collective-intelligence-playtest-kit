import { Tabs } from '@base-ui/react/tabs';
import type { DemoShellMobileTabsProps } from '../types.ts';
import { ColorModeButton } from '../components/ColorModeButton.tsx';
import { InfoDialog } from '../components/InfoDialog.tsx';
import { ParticipantDrawer } from '../components/ParticipantDrawer.tsx';
import { PageIframe } from '../components/PageIframe.tsx';

const EMCEE = 'emcee';

const TAB_CLASS =
  'h-7 shrink-0 rounded-full px-3 text-xs font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-active:bg-primary data-active:text-primary-foreground';

/**
 * The demo on a phone: the emcee's page fills the screen, with a thin row of tabs above it for any
 * tools and a strip below it opening the participant's page in a drawer. Every tab's panel stays
 * mounted, so the emcee's page keeps running while a tool shows.
 */
export function DemoShellMobileTabs({ info, emcee, participant, tools = [] }: DemoShellMobileTabsProps) {
  const tabs = [{ id: EMCEE, label: 'Emcee' }, ...tools];
  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <Tabs.Root className="flex min-h-0 flex-1 flex-col" defaultValue={EMCEE}>
        <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border bg-background px-2">
          <Tabs.List aria-label="Screens" className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <Tabs.Tab className={TAB_CLASS} key={tab.id} value={tab.id}>
                {tab.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          <ColorModeButton />
          <InfoDialog info={info} />
        </div>
        <Tabs.Panel className="min-h-0 flex-1" keepMounted value={EMCEE}>
          <PageIframe src={emcee} title="Emcee view" />
        </Tabs.Panel>
        {tools.map((tool) => (
          <Tabs.Panel className="min-h-0 flex-1 overflow-y-auto p-4" keepMounted key={tool.id} value={tool.id}>
            {tool.content}
          </Tabs.Panel>
        ))}
      </Tabs.Root>
      <ParticipantDrawer src={participant} />
    </div>
  );
}
