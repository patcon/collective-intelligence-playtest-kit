import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { storyPage } from './storyPages.ts';
import { ToolDrawerDemoShell } from './ToolDrawerDemoShell.tsx';

/**
 * `/demo2`'s shell: the emcee's page alone, which brings its own participant preview. On a phone, the
 * page fills the screen and its header's gear opens the tools drawer (see `Demo/ToolDrawer`, as a
 * stand-in page here has no gear); on desktop, as here, a phone beside the info and tools.
 */
const meta = {
  component: ToolDrawerDemoShell,
  title: 'Demo/ToolDrawerDemoShell',
  // No docs page: it shows every story inline, in one page, where what's fixed to the screen (a drawer, a sheet) or fills its height covers the page rather than its own story.
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    // The addresses the stand-in pages stand in for, for the phone's address bar.
    addresses: { emcee: 'https://example.com/emcee' },
    emcee: storyPage('Emcee', '#fde68a'),
    info: (
      <div>
        <h1 className="text-xl font-semibold">A demo</h1>
        <p className="text-sm text-muted-foreground">What the demo is, in a line or two.</p>
      </div>
    ),
    tools: [{ content: <p>Start and stop controls go here.</p>, id: 'simulator', label: 'Simulator' }],
  },
} satisfies Meta<typeof ToolDrawerDemoShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wide enough for the desktop layout: one phone, with no switch, beside the info and tools. */
export const DesktopOneScreen: Story = {
  name: 'Desktop, one-screen',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('region', { name: 'Simulator' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: /^Switch to/ })).toBeNull();
  },
};
