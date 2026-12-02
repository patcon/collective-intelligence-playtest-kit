import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { storyPage } from '../storyPages.ts';
import { PhoneStage } from './PhoneStage.tsx';

/**
 * A phone showing a page at a real phone's size, shrunk to fit. With two pages, a button over it
 * swings the phone round to the other.
 */
const meta = {
  component: PhoneStage,
  title: 'Demo/PhoneStage',
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="flex h-dvh overflow-hidden p-4">
        <Story />
      </div>
    ),
  ],
  args: { sides: [{ label: 'Emcee', src: storyPage('Emcee', '#fde68a') }] },
} satisfies Meta<typeof PhoneStage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One page, and no switch. */
export const OnePage: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button', { name: /^Switch to/ })).toBeNull();
  },
};

/** Two pages, each phone its own colour, and a switch between them. */
export const TwoPages: Story = {
  args: {
    sides: [
      { label: 'Emcee', src: storyPage('Emcee', '#fde68a') },
      { frameClassName: 'bg-sky-900', label: 'Participant', src: storyPage('Participant', '#bfdbfe') },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Switch to participant' }));
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Switch to emcee' })).toBeVisible());
  },
};
