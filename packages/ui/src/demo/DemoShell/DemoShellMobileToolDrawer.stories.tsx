import { PuzzlePieceIcon, RobotIcon } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { STAND_IN_EMCEE_SRC, storyPage } from '../storyPages.ts';
import { DemoShell } from './DemoShell.tsx';

/**
 * 006's `/demo?mobile=tool-drawer` shell, around a stand-in emcee page (`Demo/Stand-ins`) put together from the kit, loaded
 * into its frame as a real page would be. On a phone, the page fills the screen, and its header's `?`
 * and gear open the shell's info and tools drawer; its Preview shows a participant's view. On desktop,
 * a phone of it beside the info and tools.
 */
const meta = {
  component: DemoShell,
  title: 'Demo/DemoShell/MobileToolDrawer',
  // No docs page: it shows every story inline, in one page, where what's fixed to the screen (a drawer, a sheet) or fills its height covers the page rather than its own story.
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    // The addresses the stand-in pages stand in for, for the phone's address bar.
    addresses: { emcee: 'https://example.com/emcee' },
    emcee: STAND_IN_EMCEE_SRC,
    mobileLayout: 'tool-drawer',
    info: (
      <div>
        <h1 className="text-xl font-semibold">A demo</h1>
        <p className="text-sm text-muted-foreground">What the demo is, in a line or two.</p>
      </div>
    ),
    tools: [
      { content: <p className="text-sm text-muted-foreground">Start and stop controls go here.</p>, icon: <RobotIcon />, id: 'simulator', label: 'Simulator' },
      { content: <p className="text-sm text-muted-foreground">Another tool would go here.</p>, icon: <PuzzlePieceIcon />, id: 'placeholder', label: 'Placeholder' },
    ],
  },
} satisfies Meta<typeof DemoShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wide enough for the desktop layout: one phone, with no switch, beside the info and tools. */
export const DesktopOneScreen: Story = {
  name: 'Desktop, one-screen',
  // Storybook's "Tablet" (834px wide): the desktop layout, on a smaller screen than a desktop's.
  globals: { viewport: { isRotated: false, value: 'tablet' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('region', { name: 'Simulator' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: /^Switch to/ })).toBeNull();
  },
};

/** Given a participant's page, for desktop only: the phone switches between the emcee's and the participant's. */
export const DesktopTwoScreen: Story = {
  name: 'Desktop, two-screen',
  args: {
    addresses: { emcee: 'https://example.com/emcee', participant: 'https://example.com/participate' },
    participant: storyPage('Participant', '#bfdbfe'),
  },
  globals: { viewport: { isRotated: false, value: 'tablet' } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Switch to participant' })).toBeEnabled();
  },
};

/** The `pull-down-screen` layout: the phone alone, and a tab to lower the projection screen in behind it. */
export const DesktopPullDown: Story = {
  name: 'Desktop, pull-down-screen',
  args: {
    addresses: { emcee: 'https://example.com/emcee', presentation: 'https://example.com/present' },
    desktopLayout: 'pull-down-screen',
    presentation: storyPage('Presentation', '#ddd6fe'),
  },
  globals: { viewport: { isRotated: false, value: 'tablet' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Lower the screen' })).toBeVisible();
    // The emcee's phone is the only one, so there's nothing to switch to.
    await expect(canvas.queryByRole('button', { name: /^Switch to/ })).toBeNull();
  },
};

/**
 * A phone's screen: the stand-in emcee page fills it. Press its header's gear for the tools drawer, its
 * `?` for the info, and its Preview for a participant's view.
 */
export const MobileOneScreen: Story = {
  name: 'Mobile, one-screen',
  globals: { viewport: { isRotated: false, value: 'mobile2' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTitle('Emcee view')).toBeVisible();
    await expect(canvas.queryByRole('region', { name: 'Simulator' })).toBeNull();
  },
};
