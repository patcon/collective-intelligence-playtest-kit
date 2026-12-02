import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ShareQrButton } from './ShareQrButton.tsx';

const meta = {
  component: ShareQrButton,
  title: 'Phone/ShareQrButton',
} satisfies Meta<typeof ShareQrButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { url: 'https://example.test/participate' },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Show QR code' }));
    const dialog = await within(document.body).findByRole('dialog');
    const code = within(dialog).getByRole('img', { name: 'QR code for https://example.test/participate' });
    // The dialog fades in, so the code is only visible once it has.
    await waitFor(() => expect(code).toBeVisible());
  },
};
