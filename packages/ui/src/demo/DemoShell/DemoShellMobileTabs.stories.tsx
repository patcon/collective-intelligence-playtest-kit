import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { DemoShell } from './DemoShell.tsx';
import { storyPage as page } from '../storyPages.ts';

const meta = {
  component: DemoShell,
  title: 'Demo/DemoShell/MobileTabs',
  // No docs page: it shows every story inline, in one page, where what's fixed to the screen (a drawer, a sheet) or fills its height covers the page rather than its own story.
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    // The addresses the stand-in pages stand in for, for the phone's address bar.
    addresses: { emcee: 'https://example.com/emcee', participant: 'https://example.com/participate' },
    emcee: page('Emcee', '#fde68a'),
    mobileLayout: 'tabs',
    info: (
      <div>
        <h1 className="text-xl font-semibold">A demo</h1>
        <p className="text-sm text-muted-foreground">What the demo is, in a line or two.</p>
      </div>
    ),
    participant: page('Participant', '#bfdbfe'),
    tools: [{ content: <p>Start and stop controls go here.</p>, id: 'simulator', label: 'Simulator' }],
  },
} satisfies Meta<typeof DemoShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wide enough for the desktop layout: the info and tools beside a phone. */
export const DesktopTwoScreen: Story = {
  name: 'Desktop, two-screen',
  // Storybook's "Tablet" (834px wide): the desktop layout, on a smaller screen than a desktop's.
  globals: { viewport: { isRotated: false, value: 'tablet' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('region', { name: 'Simulator' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Switch to participant' })).toBeEnabled();
  },
};

/** The `pull-down-screen` layout: the phones beside the info, and a tab to lower the projection screen in behind them. */
export const DesktopPullDown: Story = {
  name: 'Desktop, pull-down-screen',
  args: {
    addresses: { emcee: 'https://example.com/emcee', participant: 'https://example.com/participate', presentation: 'https://example.com/present' },
    desktopLayout: 'pull-down-screen',
    presentation: page('Presentation', '#ddd6fe'),
  },
  globals: { viewport: { isRotated: false, value: 'tablet' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const lower = canvas.getByRole('button', { name: 'Lower the screen' });
    await expect(lower).toBeVisible();
    // Hanging from the top of the window, like a pull cord from the ceiling.
    await expect(lower.getBoundingClientRect().top).toBeCloseTo(0, 0);
    // Only the phones take turns: the screen has its own button.
    await expect(canvas.getByRole('button', { name: 'Switch to participant' })).toBeEnabled();
  },
};

/** The `all-devices` layout: the screen at the front, the emcee's phone by it, and a participant's in the audience. */
export const DesktopAllDevices: Story = {
  name: 'Desktop, all devices',
  args: {
    addresses: { emcee: 'https://example.com/emcee', participant: 'https://example.com/participate', presentation: 'https://example.com/present' },
    desktopLayout: 'all-devices',
    presentation: page('Presentation', '#ddd6fe'),
  },
  globals: { viewport: { isRotated: false, value: 'tablet' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Switch places' })).toBeVisible();
    await expect(canvas.getByTitle('Presentation view')).toBeVisible();
    // Nothing takes turns: every device is out at once.
    await expect(canvas.queryByRole('button', { name: /^Switch to/ })).toBeNull();
  },
};

/** A phone's screen: the emcee's page, with tabs along the bottom for the tools, and the participant's page in a drawer. */
export const MobileTwoScreen: Story = {
  name: 'Mobile, two-screen',
  globals: { viewport: { isRotated: false, value: 'mobile2' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTitle('Emcee view')).toBeVisible();
    await expect(canvas.getByRole('tablist', { name: 'Screens' })).toBeVisible();
  },
};
