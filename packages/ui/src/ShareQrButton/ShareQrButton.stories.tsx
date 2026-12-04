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

/** Several pages, such as an emcee's, a participant's and the room's shared screen: a tab for each, starting on the first. */
export const SeveralPages: Story = {
  args: {
    pages: [
      { label: 'Emcee', url: 'https://example.test/emcee' },
      { label: 'Participate', url: 'https://example.test/participate' },
      { label: 'Presentation', url: 'https://example.test/present' },
    ],
  },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Show QR code' }));
    const dialog = within(await within(document.body).findByRole('dialog'));
    // The dialog fades in, which can be slow while other stories run.
    await waitFor(() => expect(dialog.getByRole('img', { name: 'QR code for https://example.test/emcee' })).toBeVisible(), { timeout: 5000 });
    await userEvent.click(dialog.getByRole('tab', { name: 'Presentation' }));
    await expect(dialog.getByRole('img', { name: 'QR code for https://example.test/present' })).toBeVisible();
    await expect(dialog.getByRole('tab', { name: 'Presentation' })).toHaveAttribute('aria-selected', 'true');
  },
};

/** One page given as `pages` is just that page, with no tabs. */
export const OnePage: Story = {
  args: { pages: [{ label: 'Participate', url: 'https://example.test/participate' }] },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Show QR code' }));
    const dialog = within(await within(document.body).findByRole('dialog'));
    await waitFor(() => expect(dialog.getByRole('img', { name: 'QR code for https://example.test/participate' })).toBeVisible(), { timeout: 5000 });
    await expect(dialog.queryByRole('tab')).toBeNull();
  },
};
