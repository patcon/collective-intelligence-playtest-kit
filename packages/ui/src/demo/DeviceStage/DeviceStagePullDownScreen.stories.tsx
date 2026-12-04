import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { storyPage } from '../storyPages.ts';
import { DeviceStagePullDownScreen } from './DeviceStagePullDownScreen.tsx';

// Stand-in pages, each with the address it stands in for.
const EMCEE = { address: 'https://example.com/emcee', bezelClassName: 'bg-[#5c1f1f]', label: 'Emcee', src: storyPage('Emcee', '#fde68a') };
const PARTICIPANT = { address: 'https://example.com/participate', label: 'Participant', src: storyPage('Participant', '#bfdbfe') };
const PRESENTATION = { address: 'https://example.com/present', kind: 'projector', label: 'Presentation', src: storyPage('Presentation', '#ddd6fe') } as const;

/**
 * The phones, and a projection screen that a tab on the top edge lowers in behind them; lowered,
 * the phones shrink into the bottom right corner, in front of it.
 */
const meta = {
  component: DeviceStagePullDownScreen,
  title: 'Demo/DeviceStage/PullDownScreen',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    // The desktop demo's stage column.
    (Story) => (
      <div className="grid h-dvh grid-cols-[28rem] justify-center overflow-hidden p-4">
        <Story />
      </div>
    ),
  ],
  args: { phones: [EMCEE, PARTICIPANT], presentation: PRESENTATION },
} satisfies Meta<typeof DeviceStagePullDownScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** How long a story waits for a move to finish: generous, as animations crawl while other stories run. */
const SETTLE_MS = 10_000;

/** Once nothing in the story is moving. */
async function settled(canvasElement: HTMLElement): Promise<void> {
  await waitFor(() => expect(canvasElement.getAnimations({ subtree: true })).toHaveLength(0), { timeout: SETTLE_MS });
}

function rectOf(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

/** Lowered, a shrunk phone switching still slides right off the window, as a full-size one does. */
export const LoweredLeavesTheWindow: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Lower the screen' }));
    await settled(canvasElement);
    const slider = canvasElement.querySelector<HTMLElement>('[data-device-slide]');
    if (!slider) {
      throw new Error('expected the sliding box');
    }
    const { left, width } = rectOf(slider);
    const scale = width / slider.offsetWidth;
    await expect(scale).toBeLessThan(1);
    await userEvent.click(canvas.getByRole('button', { name: 'Switch to participant' }));
    // Its slide is in its own, shrunk pixels: on the window, it goes only as far as that times its scale.
    await expect(left + Number.parseFloat(slider.style.translate) * scale).toBeGreaterThan(document.documentElement.clientWidth);
    await settled(canvasElement);
  },
};

/** The screen up, out of sight above the stage, its page loaded; the phones at full size. */
export const ScreenUp: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const lower = canvas.getByRole('button', { name: 'Lower the screen' });
    await expect(lower).toHaveAttribute('aria-pressed', 'false');
    await expect(rectOf(canvas.getByTitle('Presentation view')).bottom).toBeLessThanOrEqual(rectOf(lower).top);
    await expect(canvas.getByRole('figure', { name: "Emcee's phone" })).toBeVisible();
  },
};

/**
 * Lowered: the screen hangs at the top, and the phone shrinks into the corner, just over the
 * screen's bottom edge. The phones still switch there, and raising the screen brings them back.
 */
export const Lowered: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const phone = () => canvas.getByRole('figure', { name: /phone$/ });
    await waitFor(() => expect(rectOf(phone()).height).toBeGreaterThan(100), { timeout: SETTLE_MS });
    const fullHeight = rectOf(phone()).height;
    const stageTop = rectOf(canvas.getByRole('button', { name: 'Lower the screen' })).top;

    await userEvent.click(canvas.getByRole('button', { name: 'Lower the screen' }));
    await settled(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Raise the screen' })).toHaveAttribute('aria-pressed', 'true');
    const screen = rectOf(canvas.getByTitle('Presentation view'));
    await expect(screen.top).toBeGreaterThan(stageTop);
    // In front of the screen's bottom edge, but not over much of it.
    await expect(rectOf(phone()).top).toBeLessThan(screen.bottom);
    await expect(rectOf(phone()).top).toBeGreaterThan(screen.top + screen.height / 2);
    await expect(rectOf(phone()).height).toBeLessThan(fullHeight);

    await userEvent.click(canvas.getByRole('button', { name: 'Switch to participant' }));
    await waitFor(() => expect(canvas.getByRole('figure', { name: "Participant's phone" })).toBeVisible(), { timeout: SETTLE_MS });
    await settled(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Raise the screen' }));
    await settled(canvasElement);
    await expect(rectOf(canvas.getByTitle('Presentation view')).bottom).toBeLessThanOrEqual(stageTop);
    await expect(rectOf(phone()).height).toBeCloseTo(fullHeight, 0);
  },
};
