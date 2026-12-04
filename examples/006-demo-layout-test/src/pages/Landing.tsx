import { LinkButton } from '@cloudflare/kumo';
import { ArrowRightIcon } from '@phosphor-icons/react';
import { ColorModeToggle } from '@playtest-kit/ui';
import { demoInfo } from './demoContent.tsx';

interface Choice {
  href: string;
  title: string;
  description: string;
}

const DEMOS: ReadonlyArray<Choice> = [
  {
    description: 'On a phone: tabs across the top for the emcee’s page and the tools, with a participant’s page in a drawer from the bottom.',
    href: '/demo',
    title: 'Demo 1: tabs',
  },
  {
    description: 'Demo 1, but on desktop the projection screen isn’t one of the phone’s turns: a tab lowers it in from above, and the phone stands in front of it.',
    href: '/demo?desktop=pull-down-screen',
    title: 'Demo 1: pull-down screen',
  },
  {
    description: 'Demo 1, but on desktop every device at once, as in a room: the screen at the front, the emcee’s phone by it, and a participant’s in the audience.',
    href: '/demo?desktop=all-devices',
    title: 'Demo 1: all devices',
  },
  {
    description: 'On a phone: just the emcee’s page, with its own participant preview, and a gear in its header opening the tools in a drawer.',
    href: '/demo?mobile=tool-drawer',
    title: 'Demo 2: tool drawer',
  },
  {
    description: 'Demo 2, but on desktop the projection screen isn’t one of the phone’s turns: a tab lowers it in from above, and the phone stands in front of it.',
    href: '/demo?mobile=tool-drawer&desktop=pull-down-screen',
    title: 'Demo 2: pull-down screen',
  },
  {
    description: 'Demo 2, but on desktop every device at once, as in a room: the screen at the front, the emcee’s phone by it, and a participant’s in the audience.',
    href: '/demo?mobile=tool-drawer&desktop=all-devices',
    title: 'Demo 2: all devices',
  },
  {
    description: 'Both demos as phones, next to each other, to try them together.',
    href: '/compare',
    title: 'Side by side',
  },
];

const PAGES = ['/emcee', '/emcee2', '/participate'];

/** `/`: what this example has to look at, the two takes on the demo page above all, or both at once. */
export function Landing() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 p-6">
      <div className="flex items-start gap-2">
        <div className="flex-1">{demoInfo}</div>
        <ColorModeToggle />
      </div>
      <ul className="flex flex-col gap-3">
        {DEMOS.map((demo) => (
          <li key={demo.href}>
            <a className="flex items-center gap-4 rounded-xl border border-kumo-line p-4 hover:bg-kumo-recessed" href={demo.href}>
              <div className="flex flex-1 flex-col gap-1">
                <span className="font-semibold text-kumo-default">{demo.title}</span>
                <span className="text-sm text-kumo-subtle">{demo.description}</span>
              </div>
              <ArrowRightIcon aria-hidden className="shrink-0 text-kumo-subtle" size={20} />
            </a>
          </li>
        ))}
      </ul>
      <nav aria-label="Pages" className="flex flex-wrap items-center gap-2 text-sm text-kumo-subtle">
        Or a page on its own:
        {PAGES.map((page) => (
          <LinkButton href={page} key={page} size="sm" variant="ghost">
            <code>{page}</code>
          </LinkButton>
        ))}
      </nav>
    </main>
  );
}
