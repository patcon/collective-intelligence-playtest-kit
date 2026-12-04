import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { storyPage } from '../storyPages.ts';

// Stand-in pages, each with the address it stands in for, for the phone's address bar.
const EMCEE = { address: 'https://example.com/emcee', label: 'Emcee', src: storyPage('Emcee', '#fde68a') };
const PARTICIPANT = { address: 'https://example.com/participate', frameClassName: 'bg-sky-900', label: 'Participant', src: storyPage('Participant', '#bfdbfe') };
import { DeviceStage } from './DeviceStage.tsx';

/**
 * A phone showing a page at a real phone's size, shrunk to fit. With two pages, a button over it
 * swings the phone round to the other.
 */
const meta = {
  component: DeviceStage,
  title: 'Demo/DeviceStage',
  // No docs page: it shows every story inline, in one page, where what's fixed to the screen (a drawer, a sheet) or fills its height covers the page rather than its own story.
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="flex h-dvh overflow-hidden p-4">
        <Story />
      </div>
    ),
  ],
  args: { devices: [EMCEE] },
} satisfies Meta<typeof DeviceStage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One page, and no switch. */
export const OneScreen: Story = {
  name: 'One-screen',
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button', { name: /^Switch to/ })).toBeNull();
  },
};

/** Two pages, each phone its own colour, and a switch between them. */
export const TwoScreen: Story = {
  name: 'Two-screen',
  args: {
    devices: [EMCEE, PARTICIPANT],
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Switch to participant' })).toBeVisible();
  },
};
