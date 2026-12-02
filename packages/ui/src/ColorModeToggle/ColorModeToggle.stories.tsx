import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { setColorMode } from '../colorMode/colorModeStore.ts';
import { ColorModeToggle } from './ColorModeToggle.tsx';

/** A header's colour-mode button: each press moves auto → light → dark, for every page on the origin. */
const meta = {
  component: ColorModeToggle,
  title: 'Room/ColorModeToggle',
  beforeEach: () => {
    setColorMode('auto');
    return () => setColorMode('auto');
  },
} satisfies Meta<typeof ColorModeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const before = canvas.getByRole('button').getAttribute('aria-label');
    await userEvent.click(canvas.getByRole('button'));
    await expect(canvas.getByRole('button').getAttribute('aria-label')).not.toBe(before);
  },
};
