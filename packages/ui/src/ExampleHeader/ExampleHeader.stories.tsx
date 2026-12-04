import { Badge } from '@cloudflare/kumo';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { ExampleHeader } from './ExampleHeader.tsx';

const meta = {
  title: 'Host/ExampleHeader',
  component: ExampleHeader,
  args: { example: '001-valence-remote', title: 'Valence remote' },
} satisfies Meta<typeof ExampleHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { backHref: 'https://example.test/', badge: <Badge variant="success">connected</Badge> },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Valence remote' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'All examples' })).toHaveAttribute('href', 'https://example.test/');
    await expect(canvas.getByRole('link', { name: 'Source on GitHub (opens in a new tab)' })).toHaveAttribute(
      'href',
      'https://github.com/patcon/collective-intelligence-playtest-kit/tree/main/examples/001-valence-remote',
    );
  },
};

export const WithDescription: Story = {
  args: { backHref: 'https://example.test/', children: 'Phones as valence remotes, streaming to a room.' },
};

/** With no landing page to go back to (no `VITE_LANDING_URL`, as in local dev), there's no home icon. */
export const NoLandingPage: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('link', { name: 'All examples' })).toBeNull();
  },
};

/** With a page to share, a share icon after the GitHub link opens a QR code for it. */
export const WithShare: Story = {
  args: { shareUrl: 'https://example.test/demo' },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Share with a QR code' }));
    const code = await screen.findByRole('img', { name: 'QR code for https://example.test/demo' });
    await waitFor(() => expect(code).toBeVisible(), { timeout: 5000 });
  },
};
