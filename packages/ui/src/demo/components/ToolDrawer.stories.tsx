import { PuzzlePieceIcon, RobotIcon } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useReducer, useState } from 'react';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { useWindowHeight } from '../hooks/useWindowHeight.ts';
import { reduceDemoPanels } from '../lib/demoPanels.ts';
import type { ToolsDrawerState } from '../lib/demoPanels.ts';
import { Button } from '../shadcn/button.tsx';
import type { DemoTool } from '../types.ts';
import { ToolDrawer, toolDrawerCover } from './ToolDrawer.tsx';

const SIMULATOR: DemoTool = {
  content: (
    <div className="grid gap-3 text-sm">
      <p className="text-muted-foreground">Simulated people join the room and tap at random until you stop them.</p>
      <Button className="justify-self-start">Start</Button>
    </div>
  ),
  icon: <RobotIcon />,
  id: 'simulator',
  label: 'Simulator',
};

const PLACEHOLDER: DemoTool = {
  content: <p className="text-sm text-muted-foreground">Another tool would go here.</p>,
  icon: <PuzzlePieceIcon />,
  id: 'placeholder',
  label: 'Placeholder',
};

interface StageProps {
  tools: ReadonlyArray<DemoTool>;
  /** How the drawer starts. */
  initial: ToolsDrawerState;
  /** Whether the page starts making room for the drawer (the header's squeeze toggle on). */
  squeezed?: boolean;
}

/** The drawer over a stand-in page, wired as the phone demo shell wires it, with the page's gear as a button. */
function ToolDrawerStage({ tools, initial, squeezed = false }: StageProps) {
  const [panels, dispatch] = useReducer(reduceDemoPanels, { info: false, tools: initial });
  const [squeeze, setSqueeze] = useState(squeezed);
  const cover = toolDrawerCover(panels.tools, useWindowHeight());
  return (
    <div className="relative h-dvh bg-background text-foreground">
      <div
        className="absolute inset-x-0 top-0 flex flex-col items-center justify-between gap-4 bg-amber-100 p-6 text-neutral-900 transition-[bottom] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ bottom: squeeze ? cover : 0 }}
      >
        {/* The id names it in Storybook's Interactions panel, which otherwise lists its classes. */}
        <Button id="page-gear" onClick={() => dispatch({ panel: 'tools', type: 'requested' })} variant="outline">
          The page’s gear
        </Button>
        <p className="text-sm">The page’s bottom edge</p>
      </div>
      <ToolDrawer
        onSnap={(state) => dispatch({ state, type: 'snapped' })}
        onSqueezeChange={setSqueeze}
        onStateChange={(state) => dispatch({ state, type: 'tools' })}
        squeeze={squeeze}
        state={panels.tools}
        tools={tools}
      />
    </div>
  );
}

/**
 * The phone demo shell's drawer of demo tools. Drag it by its top row: it tucks away to a peek, and
 * flicked down from open, stops there; from the peek, a swipe or its X hides it. Best seen at a phone's
 * size (the viewport toolbar), and on a touch screen.
 */
const meta = {
  component: ToolDrawerStage,
  title: 'Demo/ToolDrawer',
  // No docs page: it shows every story inline, in one page, where what's fixed to the screen (a drawer, a sheet) or fills its height covers the page rather than its own story.
  tags: ['!autodocs'],
  // A phone's screen, as the drawer is the phone demo shell's: Storybook's "Large mobile".
  globals: { viewport: { isRotated: false, value: 'mobile2' } },
  parameters: { layout: 'fullscreen' },
  args: { initial: 'open', tools: [SIMULATOR, PLACEHOLDER] },
  // Keyed, so switching stories starts each drawer afresh rather than carrying the last one's state over.
  render: (args) => <ToolDrawerStage key={`${args.initial}-${args.tools.length}-${args.squeezed}`} {...args} />,
} satisfies Meta<typeof ToolDrawerStage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two tools or more: tabs along the bottom. */
export const MultipleTabs: Story = {
  name: 'Multiple Tabs',
  play: async () => {
    await expect(await screen.findByRole('tab', { name: 'Simulator' })).toBeVisible();
    await expect(screen.getByRole('tab', { name: 'Placeholder' })).toBeVisible();
    await expect(screen.getByRole('button', { name: 'Tuck tools away' })).toBeVisible();
  },
};

/** Just one tool: no tabs, and its name in the title ("Demo tools: Simulator"). */
export const OneTab: Story = {
  name: 'One Tab',
  args: { tools: [SIMULATOR] },
  play: async () => {
    await expect(await screen.findByText('Simulator')).toBeVisible();
    await expect(screen.queryByRole('tablist')).toBeNull();
  },
};

/** Open, with its squeeze toggle on: the page stops above the drawer, so all of it shows, rather than going under it. */
export const ShowMainContent: Story = {
  name: 'Show main content',
  args: { squeezed: true },
  play: async () => {
    await expect(await screen.findByRole('button', { name: 'Make room for the tools' })).toHaveAttribute('aria-pressed', 'true');
    const edge = screen.getByText('The page’s bottom edge');
    const drawer = await screen.findByRole('dialog');
    // Above the drawer, not under it.
    await waitFor(() => expect(edge.getBoundingClientRect().bottom).toBeLessThanOrEqual(drawer.getBoundingClientRect().top));
  },
};

/** Tucked away: the top row and a grey band, clear of the phone's bottom edge. */
export const Peek: Story = {
  args: { initial: 'peek' },
  play: async () => {
    await expect(await screen.findByRole('button', { name: 'Show tools' })).toBeVisible();
  },
};

/** Hidden until the page's gear opens it. */
export const Hidden: Story = {
  args: { initial: 'hidden' },
  play: async () => {
    await expect(await screen.findByRole('button', { name: 'The page’s gear' })).toBeVisible();
    await expect(screen.queryByRole('button', { name: 'Hide tools' })).toBeNull();
  },
};

/** Hidden at first, then opened by the page's gear, as a phone's header opens it. */
export const Opened: Story = {
  args: { initial: 'hidden' },
  play: async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'The page’s gear' }));
    await expect(await screen.findByRole('tab', { name: 'Simulator' })).toBeVisible();
  },
};
