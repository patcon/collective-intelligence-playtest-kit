import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { RoomStatusDot } from './RoomStatusDot.tsx';

const meta = {
  title: 'Room/RoomStatusDot',
  component: RoomStatusDot,
  args: { status: 'open' },
} satisfies Meta<typeof RoomStatusDot>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Connected: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Connected' })).toBeVisible();
  },
};

export const Connecting: Story = {
  args: { status: 'connecting' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Connecting' })).toBeVisible();
  },
};

export const Reconnecting: Story = {
  args: { status: 'closed' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Reconnecting' })).toBeVisible();
  },
};

/** Connected but only looking on (as in an emcee's preview): grey, as the room can't see this device. */
export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: /^Connected, lurking/ })).toBeVisible();
  },
};

/** Read-only changes only connected's colour: connecting is amber either way. */
export const ReadOnlyWhileConnecting: Story = {
  args: { readOnly: true, status: 'connecting' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Connecting' })).toBeVisible();
  },
};
