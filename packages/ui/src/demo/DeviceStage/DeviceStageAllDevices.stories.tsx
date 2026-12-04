import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { storyPage } from '../storyPages.ts';
import { DeviceStageAllDevices } from './DeviceStageAllDevices.tsx';

// Stand-in pages, each with the address it stands in for.
const EMCEE = { address: 'https://example.com/emcee', bezelClassName: 'bg-[#5c1f1f]', label: 'Emcee', src: storyPage('Emcee', '#fde68a') };
const PARTICIPANT = { address: 'https://example.com/participate', label: 'Participant', src: storyPage('Participant', '#bfdbfe') };
const PRESENTATION = { address: 'https://example.com/present', kind: 'projector', label: 'Presentation', src: storyPage('Presentation', '#ddd6fe') } as const;

/**
 * Every device at once, as in a room: the screen at the front, the emcee's phone by it, and a
 * participant's, bigger and nearer, in the audience. A button swaps the phones' places.
 */
const meta = {
  component: DeviceStageAllDevices,
  title: 'Demo/DeviceStage/AllDevices',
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
} satisfies Meta<typeof DeviceStageAllDevices>;

export default meta;
type Story = StoryObj<typeof meta>;

/** How long a story waits for a move to finish: generous, as animations crawl while other stories run. */
const SETTLE_MS = 10_000;

async function settled(canvasElement: HTMLElement): Promise<void> {
  await waitFor(() => expect(canvasElement.getAnimations({ subtree: true })).toHaveLength(0), { timeout: SETTLE_MS });
}

function rectOf(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

/** The scene's box (the part of the stage the room takes, from its top), the screen's, and each phone's, once laid out. */
async function measure(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await waitFor(() => expect(rectOf(canvas.getByRole('figure', { name: "Emcee's phone" })).height).toBeGreaterThan(50), { timeout: SETTLE_MS });
  await settled(canvasElement);
  const scene = canvasElement.querySelector(':scope > div > div > div');
  if (!scene) {
    throw new Error('expected the scene');
  }
  return {
    emcee: rectOf(canvas.getByRole('figure', { name: "Emcee's phone" })),
    participant: rectOf(canvas.getByRole('figure', { name: "Participant's phone" })),
    screen: rectOf(canvas.getByTitle('Presentation view')),
    scene: rectOf(scene),
  };
}

/** The emcee's phone by the screen, a little in front of it; the participant's bigger, at the bottom left. */
export const ThreeDevices: Story = {
  name: 'Three devices',
  play: async ({ canvasElement }) => {
    const { emcee, participant, screen, scene } = await measure(canvasElement);
    await expect(emcee.top).toBeLessThan(screen.bottom);
    await expect(emcee.top).toBeGreaterThan(screen.top + screen.height / 2);
    await expect(emcee.right).toBeCloseTo(scene.right, 0);
    await expect(participant.height).toBeGreaterThan(emcee.height);
    await expect(participant.left).toBeCloseTo(scene.left, 0);
    await expect(participant.bottom).toBeCloseTo(scene.bottom, 0);
  },
};

/** Switching places puts the participant's phone by the screen, and the emcee's in the audience. */
export const SwitchPlaces: Story = {
  play: async ({ canvasElement }) => {
    const before = await measure(canvasElement);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Switch places' }));
    const after = await measure(canvasElement);
    await expect(after.participant.top).toBeCloseTo(before.emcee.top, 0);
    await expect(after.participant.height).toBeCloseTo(before.emcee.height, 0);
    await expect(after.emcee.left).toBeCloseTo(before.participant.left, 0);
    await expect(after.emcee.height).toBeCloseTo(before.participant.height, 0);
  },
};

/** With only the emcee's phone, it stands in front of the screen's bottom right corner, and there's nothing to switch. */
export const EmceeOnly: Story = {
  args: { phones: [EMCEE] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(rectOf(canvas.getByRole('figure', { name: "Emcee's phone" })).height).toBeGreaterThan(50), { timeout: SETTLE_MS });
    const emcee = rectOf(canvas.getByRole('figure', { name: "Emcee's phone" }));
    const screen = rectOf(canvas.getByTitle('Presentation view'));
    await expect(emcee.top).toBeLessThan(screen.bottom);
    await expect(emcee.top).toBeGreaterThan(screen.top + screen.height / 2);
    await expect(canvas.queryByRole('button', { name: 'Switch places' })).toBeNull();
  },
};
