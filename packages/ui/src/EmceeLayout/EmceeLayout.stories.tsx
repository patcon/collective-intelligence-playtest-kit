import { Button } from '@cloudflare/kumo';
import { ArrowCounterClockwiseIcon, PuzzlePieceIcon, RobotIcon } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, within } from 'storybook/test';
import { ColorModeToggle } from '../ColorModeToggle/ColorModeToggle.tsx';
import type { DemoTool } from '../demo/types.ts';
import { EmceeLayout } from './EmceeLayout.tsx';

const SIMULATOR: DemoTool = {
  content: <p className="text-sm text-muted-foreground">Simulated people join the room and tap at random until you stop them.</p>,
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

/** A stand-in for an emcee's page: a few people's taps, and a Reset at the bottom. */
function StandInTallies() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
      <div className="flex items-baseline justify-between">
        <p className="text-sm text-kumo-subtle">3 here</p>
        <p className="text-2xl font-semibold tabular-nums">12 taps</p>
      </div>
      <ul className="flex min-h-0 flex-1 flex-col gap-1 font-mono text-sm">
        <li>8eb0ed · 6</li>
        <li>596012 · 4</li>
        <li>bf0445 · 2</li>
      </ul>
      <Button className="self-start" icon={ArrowCounterClockwiseIcon} variant="secondary">
        Reset
      </Button>
    </div>
  );
}

/**
 * An emcee's phone page in one piece: header, page, and tools in a drawer opened by the header's gear.
 * No frames, as an app page would be.
 */
const meta = {
  component: EmceeLayout,
  title: 'Phone/EmceeLayout',
  parameters: { layout: 'fullscreen' },
  // No docs page: it shows every story inline, in one page, where the drawer, fixed to the screen, covers the page rather than its own story.
  tags: ['!autodocs'],
  globals: { viewport: { isRotated: false, value: 'mobile2' } },
  args: { actions: <ColorModeToggle />, children: <StandInTallies />, status: 'open', title: 'Emcee', tools: [SIMULATOR, PLACEHOLDER] },
} satisfies Meta<typeof EmceeLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

/** With tools: the header's gear opens them in the drawer. */
export const WithTools: Story = {
  name: 'With tools',
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Tools' })).toBeVisible();
  },
};

/** The gear pressed: the drawer open, its tools in tabs. */
export const ToolsOpen: Story = {
  name: 'Tools open',
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Tools' }));
    await expect(await screen.findByRole('tab', { name: 'Simulator' })).toBeVisible();
  },
};

/** Without tools: no gear, and no drawer. */
export const NoTools: Story = {
  name: 'No tools',
  args: { tools: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button', { name: 'Tools' })).toBeNull();
  },
};
