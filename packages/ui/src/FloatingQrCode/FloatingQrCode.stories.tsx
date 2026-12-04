import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { FloatingQrCode } from './FloatingQrCode.tsx';

const URL = 'https://example.test/participate';
const STORAGE_KEY = 'storybook:floating-qr';

const meta = {
  title: 'Host/FloatingQrCode',
  component: FloatingQrCode,
  args: { storageKey: STORAGE_KEY, url: URL },
  parameters: { layout: 'fullscreen' },
  // Each story starts with the code put away, whatever the last one left in the session.
  beforeEach: () => sessionStorage.removeItem(STORAGE_KEY),
  decorators: [
    (Story) => (
      <div className="relative h-dvh overflow-hidden bg-kumo-base">
        <p className="px-6 pt-16 text-4xl font-semibold text-kumo-default">Tap counter</p>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FloatingQrCode>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Put away: only the QR code button, in the top left corner, as on every screen. */
export const Hidden: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Show QR code' })).toBeVisible();
    await expect(canvas.queryByRole('img', { name: `QR code for ${URL}` })).toBeNull();
  },
};

/** Brought out: in the bottom right corner, drawn in the text colour on nothing; its background and close buttons show on hover, and the corner button puts it away too. */
export const Shown: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Show QR code' }));
    await expect(await canvas.findByRole('img', { name: `QR code for ${URL}` })).toBeVisible();
    const background = canvas.getByRole('button', { name: 'Background' });
    await expect(background).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(background);
    await expect(background).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Hide QR code' }));
    await expect(canvas.queryByRole('img', { name: `QR code for ${URL}` })).toBeNull();
    // Its own close button puts it away too.
    await userEvent.click(canvas.getByRole('button', { name: 'Show QR code' }));
    await userEvent.click(await canvas.findByRole('button', { name: 'Close QR code' }));
    await expect(canvas.queryByRole('img', { name: `QR code for ${URL}` })).toBeNull();
  },
};

/** The arrow keys move it, `+` and `-` resize it, and its place lasts the session, as a reload would find it. */
export const MovedAndKept: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Show QR code' }));
    const code = await canvas.findByRole('group', { name: /^QR code for/ });
    const before = code.getBoundingClientRect();
    code.focus();
    await userEvent.keyboard('{Shift>}{ArrowLeft}{ArrowUp}{/Shift}-');
    const after = code.getBoundingClientRect();
    await expect(after.left).toBeLessThan(before.left);
    await expect(after.top).toBeLessThan(before.top);
    await expect(after.width).toBeLessThan(before.width);
    const kept: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    await expect(kept).toMatchObject({ open: true });
  },
};

/** Escape puts it away again. */
export const PutAway: Story = {
  name: 'Put away with Escape',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Show QR code' }));
    (await canvas.findByRole('group', { name: /^QR code for/ })).focus();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', { name: 'Show QR code' })).toBeVisible();
  },
};
