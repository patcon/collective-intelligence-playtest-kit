import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { storyPage } from '../storyPages.ts';
import { DevicePhone } from './DevicePhone.tsx';

const DEVICE = { address: 'https://example.com/emcee', label: 'Emcee', src: storyPage('Emcee', '#fde68a') };

/**
 * A phone showing a page at a real phone's size (390×844), shrunk to fit, with an address bar that
 * opens the page in a new tab.
 */
const meta = {
  component: DevicePhone,
  title: 'Demo/Device/Phone',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="relative m-4">
        <Story />
      </div>
    ),
  ],
  args: { device: DEVICE, hidden: false, fit: { height: 600, width: 448 } },
} satisfies Meta<typeof DevicePhone>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Shorter than a phone: shrunk to the space's height, its address bar opening the address it stands in for. */
export const Shrunk: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const phone = canvas.getByRole('figure', { name: "Emcee's phone" }).getBoundingClientRect();
    await expect(phone.height).toBeCloseTo(600, 0);
    await expect(phone.width).toBeLessThanOrEqual(448);
    await expect(canvas.getByRole('link', { name: /example\.com\/emcee/ })).toHaveAttribute('href', 'https://example.com/emcee');
  },
};

/** Room to spare: life size (the screen plus its bezel), and no bigger. */
export const LifeSize: Story = {
  args: { fit: { height: 2000, width: 2000 } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('figure', { name: "Emcee's phone" }).getBoundingClientRect().width).toBeCloseTo(414, 0);
  },
};

/** Hidden: out of sight, but its page stays loaded. */
export const Hidden: Story = {
  args: { hidden: true },
  play: async ({ canvasElement }) => {
    // Found by its page, as a hidden figure has no accessible name to find it by.
    const page = within(canvasElement).getByTitle('Emcee view');
    await expect(page).toBeInTheDocument();
    await expect(page.closest('figure')).not.toBeVisible();
  },
};
