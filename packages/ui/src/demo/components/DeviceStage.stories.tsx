import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { storyPage } from '../storyPages.ts';

// Stand-in pages, each with the address it stands in for, for the phone's address bar.
const EMCEE = { address: 'https://example.com/emcee', label: 'Emcee', src: storyPage('Emcee', '#fde68a') };
const PRESENTATION = { address: 'https://example.com/present', label: 'Presentation', src: storyPage('Presentation', '#ddd6fe') };
const PARTICIPANT = { address: 'https://example.com/participate', frameClassName: 'bg-sky-900', label: 'Participant', src: storyPage('Participant', '#bfdbfe') };
import { DeviceStage } from './DeviceStage.tsx';

/**
 * A phone showing a page at a real phone's size, shrunk to fit and centred. With more than one page,
 * a button under it swings the phone round to the next.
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

/** Three pages: the button cycles through them all and back to the first. */
export const ThreeScreen: Story = {
  name: 'Three-screen',
  args: {
    devices: [EMCEE, PARTICIPANT, PRESENTATION],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /^Switch to/ });
    for (const [showing, next] of [
      ['Participant', 'presentation'],
      ['Presentation', 'emcee'],
      ['Emcee', 'participant'],
    ]) {
      await userEvent.click(button);
      await waitFor(() => expect(canvas.getByRole('figure', { name: `${showing}'s phone` })).toBeVisible());
      await expect(button).toHaveTextContent(`Switch to ${next}`);
      // Let the phone finish sliding back, as a person would, before the next press.
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  },
};

/** Centred in the space it's given, top to bottom, as well as side to side. */
export const Centred: Story = {
  args: {
    devices: [EMCEE, PARTICIPANT],
  },
  play: async ({ canvasElement }) => {
    const stage = canvasElement.querySelector(':scope > div > div');
    const phone = within(canvasElement).getByRole('figure').parentElement?.parentElement;
    if (!stage || !phone) {
      throw new Error('expected the stage and the phone');
    }
    const outer = stage.getBoundingClientRect();
    const inner = phone.getBoundingClientRect();
    await expect(Math.abs(inner.top - outer.top - (outer.bottom - inner.bottom))).toBeLessThan(2);
  },
};
