import { EyeIcon } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, screen, userEvent } from 'storybook/test';
import { Button } from '../shadcn/button.tsx';
import { storyPage } from '../storyPages.ts';
import { PreviewSheet } from './PreviewSheet.tsx';

/** The sheet with its trigger, its page standing in for `/participate`, visible or lurking. */
function PreviewSheetStage({ initialSeen }: { initialSeen: boolean }) {
  const [seen, setSeen] = useState(initialSeen);
  return (
    <PreviewSheet
      onSeenChange={setSeen}
      seen={seen}
      src={seen ? storyPage('Participant, visible', '#bbf7d0') : storyPage('Participant, lurking', '#bfdbfe')}
      trigger={
        <Button size="sm" variant="outline">
          <EyeIcon /> Preview
        </Button>
      }
    />
  );
}

/**
 * The emcee header's Preview: slides a participant's page in from the left, over the whole screen.
 * The eye in its header switches between only looking on (lurking) and taking part (visible).
 */
const meta = {
  component: PreviewSheetStage,
  title: 'Demo/PreviewSheet',
  // No docs page: it shows every story inline, in one page, where what's fixed to the screen (a drawer, a sheet) or fills its height covers the page rather than its own story.
  tags: ['!autodocs'],
  // A phone's screen, as the preview is an emcee's phone's: Storybook's "Large mobile".
  globals: { viewport: { isRotated: false, value: 'mobile2' } },
  args: { initialSeen: false },
} satisfies Meta<typeof PreviewSheetStage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Only looking on: a closed eye, and the room can't see the previewer. */
export const Lurking: Story = {
  play: async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Preview' }));
    await expect(await screen.findByRole('button', { pressed: false })).toHaveTextContent('Lurking');
  },
};

/** Taking part: an open eye, and the previewer is a participant like any other. */
export const Visible: Story = {
  args: { initialSeen: true },
  play: async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Preview' }));
    await expect(await screen.findByRole('button', { pressed: true })).toHaveTextContent('Visible');
  },
};
