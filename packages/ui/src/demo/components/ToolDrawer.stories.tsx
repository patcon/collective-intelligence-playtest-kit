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
}

/** The drawer over a stand-in page, wired as the phone demo shell wires it, with the page's gear as a button. */
function ToolDrawerStage({ tools, initial }: StageProps) {
  const [panels, dispatch] = useReducer(reduceDemoPanels, { info: false, tools: initial });
  const [squeeze, setSqueeze] = useState(false);
  const cover = toolDrawerCover(panels.tools, useWindowHeight());
  return (
    <div className="relative h-dvh bg-background text-foreground">
      <div
        className="absolute inset-x-0 top-0 flex flex-col items-center justify-between gap-4 bg-amber-100 p-6 text-neutral-900 transition-[bottom] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ bottom: squeeze ? cover : 0 }}
      >
        <Button onClick={() => dispatch({ panel: 'tools', type: 'requested' })} variant="outline">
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
  parameters: { layout: 'fullscreen' },
  args: { initial: 'open', tools: [SIMULATOR, PLACEHOLDER] },
} satisfies Meta<typeof ToolDrawerStage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two tools, in tabs along the bottom. */
export const Open: Story = {
  play: async () => {
    await expect(await screen.findByRole('tab', { name: 'Simulator' })).toBeVisible();
    await expect(screen.getByRole('tab', { name: 'Placeholder' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Tuck tools away' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Show tools' })).toBeVisible());
  },
};

/** Tucked away: the top row and a grey band, clear of the phone's bottom edge. */
export const Peek: Story = {
  args: { initial: 'peek' },
  play: async () => {
    await expect(await screen.findByRole('button', { name: 'Show tools' })).toBeVisible();
  },
};

/** Just one tool: no tabs, and its name in the title. */
export const OneTool: Story = {
  args: { tools: [SIMULATOR] },
  play: async () => {
    await expect(await screen.findByText('Simulator')).toBeVisible();
    await expect(screen.queryByRole('tablist')).toBeNull();
  },
};

/** Hidden until the page's gear opens it. */
export const Hidden: Story = {
  args: { initial: 'hidden' },
  play: async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'The page’s gear' }));
    await expect(await screen.findByRole('tab', { name: 'Simulator' })).toBeVisible();
  },
};
