import type { DemoShellProps } from '../types.ts';
import { PhoneStage } from './PhoneStage.tsx';

/**
 * The demo on a wide screen: the title, description and any tools on the left, where there's room for
 * them, and a phone on the right showing the emcee's page or a participant's, at a phone's real size.
 */
export function DesktopDemo({ info, emcee, participate, tools = [] }: DemoShellProps) {
  return (
    <div className="grid h-dvh grid-cols-[minmax(0,1fr)_minmax(0,28rem)] gap-8 bg-background p-6 text-foreground">
      <div className="flex min-h-0 flex-col gap-6 overflow-y-auto">
        {info}
        {tools.map((tool) => (
          <section aria-label={tool.label} className="flex flex-col gap-3 rounded-xl border border-border p-4" key={tool.id}>
            <h2 className="text-sm font-medium">{tool.label}</h2>
            {tool.content}
          </section>
        ))}
      </div>
      <PhoneStage
        sides={[
          { label: 'Emcee', src: emcee },
          { label: 'Participant', src: participate },
        ]}
      />
    </div>
  );
}
