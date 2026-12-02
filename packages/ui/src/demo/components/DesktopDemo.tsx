import type { DemoShellProps } from '../types.ts';
import { PhoneStage } from './PhoneStage.tsx';
import type { PhoneSide } from './PhoneStage.tsx';

/** Without `participate`, the phone shows only the emcee's page, with no switch. */
export type DesktopDemoProps = Omit<DemoShellProps, 'participate'> & { participate?: DemoShellProps['participate'] };

/**
 * The demo on a wide screen: the title, description and any tools on the left, where there's room for
 * them, and a phone on the right showing the emcee's page or a participant's, at a phone's real size.
 */
export function DesktopDemo({ info, emcee, participate, tools = [] }: DesktopDemoProps) {
  const emceeSide: PhoneSide = { frameClassName: 'bg-[#5c1f1f]', label: 'Emcee', src: emcee };
  return (
    <div className="grid h-dvh grid-cols-[minmax(0,1fr)_minmax(0,28rem)] gap-8 overflow-hidden bg-background py-6 pr-3 pl-6 text-foreground">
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
        className="justify-end"
        sides={participate ? [emceeSide, { frameClassName: 'bg-neutral-900', label: 'Participant', src: participate }] : [emceeSide]}
      />
    </div>
  );
}
