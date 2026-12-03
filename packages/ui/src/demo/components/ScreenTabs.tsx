import { Tabs } from '@base-ui/react/tabs';
import type { ReactNode } from 'react';

export interface ScreenTab {
  id: string;
  label: string;
}

/** A thin row of chips, one per screen, for switching which fills the phone. */
export function ScreenTabList({ screens, children }: { screens: ReadonlyArray<ScreenTab>; children?: ReactNode }) {
  return (
    <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border bg-background px-2">
      <Tabs.List aria-label="Screens" className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {screens.map((screen) => (
          <Tabs.Tab
            className="h-7 shrink-0 rounded-full px-3 text-xs font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-active:bg-primary data-active:text-primary-foreground"
            key={screen.id}
            value={screen.id}
          >
            {screen.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {children}
    </div>
  );
}

/** One screen's content, kept mounted while another is showing, so an iframe in it keeps running. */
export function ScreenPanel({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <Tabs.Panel className={className} keepMounted value={id}>
      {children}
    </Tabs.Panel>
  );
}
