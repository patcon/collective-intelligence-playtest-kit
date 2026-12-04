import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { StandInEmceePage, StandInParticipantView } from './StandInPages.tsx';

/**
 * Stand-in pages, put together from the kit as an app's would be. The demo shell stories load the
 * emcee's into their phone, by its story's own address (`STAND_IN_EMCEE_SRC`), as the shell would a real page.
 */
const meta = {
  title: 'Demo/Stand-ins',
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
  globals: { viewport: { isRotated: false, value: 'mobile2' } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const EmceePage: Story = {
  name: 'Emcee page',
  render: () => <StandInEmceePage />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Emcee' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Preview' })).toBeVisible();
  },
};

export const ParticipantView: Story = {
  name: 'Participant view',
  render: () => (
    <div className="h-dvh">
      <StandInParticipantView readOnly={false} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Tap' })).toBeEnabled();
  },
};
