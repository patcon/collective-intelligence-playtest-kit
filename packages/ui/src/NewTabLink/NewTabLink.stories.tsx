import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { NewTabLink } from './NewTabLink.tsx';

const URL = 'https://example.test/present';

const meta = {
  title: 'Host/NewTabLink',
  component: NewTabLink,
  args: { children: URL, href: URL },
} satisfies Meta<typeof NewTabLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: `${URL} (opens in a new tab)` });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link.querySelector('svg')).toBeInTheDocument();
  },
};
