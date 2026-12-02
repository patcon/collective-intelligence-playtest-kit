import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { DemoShell } from './DemoShell.tsx';
import { storyPage as page } from './storyPages.ts';

const meta = {
  component: DemoShell,
  title: 'Demo/DemoShell',
  parameters: { layout: 'fullscreen' },
  args: {
    emcee: page('Emcee', '#fde68a'),
    info: (
      <div>
        <h1 className="text-xl font-semibold">A demo</h1>
        <p className="text-sm text-muted-foreground">What the demo is, in a line or two.</p>
      </div>
    ),
    participate: page('Participant', '#bfdbfe'),
    tools: [{ content: <p>Start and stop controls go here.</p>, id: 'simulator', label: 'Simulator' }],
  },
} satisfies Meta<typeof DemoShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wide enough for the desktop layout: the info and tools beside a phone. */
export const Desktop: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('region', { name: 'Simulator' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Switch to participant' })).toBeEnabled();
  },
};
