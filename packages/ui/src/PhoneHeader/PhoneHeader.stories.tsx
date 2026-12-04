import { Button } from '@cloudflare/kumo';
import { EyeClosedIcon, GearSixIcon } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ColorModeToggle } from '../ColorModeToggle/ColorModeToggle.tsx';
import { PhoneHeader } from './PhoneHeader.tsx';

/** A phone page's top row: QR code, title, actions, controls, and the connection's dot. */
const meta = {
  component: PhoneHeader,
  title: 'Phone/PhoneHeader',
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { isRotated: false, value: 'mobile2' } },
  args: { status: 'open' },
} satisfies Meta<typeof PhoneHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An emcee's: a title, a Preview and the colour mode. */
export const Emcee: Story = {
  args: {
    actions: (
      <>
        <Button icon={EyeClosedIcon} size="sm" variant="secondary">
          Preview
        </Button>
        <ColorModeToggle />
      </>
    ),
    title: 'Emcee',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Emcee' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Show QR code' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'Connected' })).toBeVisible();
  },
};

/** An emcee's in the app itself, with its own gear for a tools drawer, in place of the demo's. */
export const WithControls: Story = {
  name: 'With controls',
  args: {
    controls: <Button aria-label="Tools" icon={GearSixIcon} shape="square" size="sm" variant="ghost" />,
    title: 'Emcee',
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Tools' })).toBeVisible();
  },
};

/** A participant's: no title. */
export const Participant: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('heading')).toBeNull();
  },
};

/** A participant's in an emcee's preview: lurking (a grey dot), its QR code still the participant's page, and none of the demo's controls. */
export const InPreview: Story = {
  name: 'In preview',
  args: { controls: null, readOnly: true, shareUrl: 'https://example.com/participate' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Show QR code' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: /^Connected, lurking/ })).toBeVisible();
  },
};

/** Still connecting: an amber dot. */
export const Connecting: Story = {
  args: { status: 'connecting', title: 'Emcee' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Connecting' })).toBeVisible();
  },
};
