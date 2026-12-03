import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { JoinParticipatePanel } from './JoinParticipatePanel.tsx';

const URL = 'https://example.test/participate';

const meta = {
  title: 'Host/JoinParticipatePanel',
  component: JoinParticipatePanel,
  args: { url: URL },
} satisfies Meta<typeof JoinParticipatePanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Participant interface' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: `QR code for ${URL}` })).toBeVisible();
  },
};

export const Panel: Story = { args: { panel: true } };

export const DefaultUrl: Story = {
  args: { url: undefined },
  play: async ({ canvasElement }) => {
    const url = `${window.location.origin}/participate`;
    await expect(within(canvasElement).getByRole('link', { name: `${url} (opens in a new tab)` })).toHaveAttribute('href', url);
  },
};
