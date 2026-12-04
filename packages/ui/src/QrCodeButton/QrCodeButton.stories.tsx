import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { QrCodeButton } from './QrCodeButton.tsx';

const meta = {
  title: 'Host/QrCodeButton',
  component: QrCodeButton,
} satisfies Meta<typeof QrCodeButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Show QR code' })).toBeVisible();
  },
};
