import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { storyPage } from '../storyPages.ts';
import { DeviceProjector } from './DeviceProjector.tsx';

const DEVICE = { address: 'https://example.com/present', kind: 'projector', label: 'Presentation', src: storyPage('Presentation', '#ddd6fe') } as const;

/**
 * A projection screen on a stand, for the room's shared page: laid out at 1280×720 and shrunk to fit,
 * with its address in a bar on its top edge.
 */
const meta = {
  component: DeviceProjector,
  title: 'Demo/Device/Projector',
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
} satisfies Meta<typeof DeviceProjector>;

export default meta;
type Story = StoryObj<typeof meta>;

/** In a phone-sized column, as on the desktop demo: small, 16:9, its address bar readable across its top edge. */
export const InAColumn: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const screen = canvas.getByTitle('Presentation view').getBoundingClientRect();
    await expect(screen.width / screen.height).toBeCloseTo(16 / 9, 1);
    await expect(screen.width).toBeLessThanOrEqual(448);
    const bar = canvas.getByRole('link', { name: /example\.com\/present/ });
    await expect(bar).toHaveAttribute('href', 'https://example.com/present');
    // Half above the screen (its bezel is just above the page), half over it.
    const { top, bottom } = bar.getBoundingClientRect();
    await expect(top).toBeLessThan(screen.top);
    await expect(bottom).toBeGreaterThan(screen.top);
  },
};

/** Room to spare: life size, and no bigger. */
export const LifeSize: Story = {
  args: { fit: { height: 2000, width: 2000 } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTitle('Presentation view').getBoundingClientRect().width).toBeCloseTo(1280, 0);
  },
};
