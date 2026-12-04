import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { storyPage } from '../storyPages.ts';

// Stand-in pages, each with the address it stands in for, for the phone's address bar.
const EMCEE = { address: 'https://example.com/emcee', label: 'Emcee', src: storyPage('Emcee', '#fde68a') };
const PRESENTATION = { address: 'https://example.com/present', kind: 'projector', label: 'Presentation', src: storyPage('Presentation', '#ddd6fe') } as const;
const PARTICIPANT = { address: 'https://example.com/participate', bezelClassName: 'bg-sky-900', label: 'Participant', src: storyPage('Participant', '#bfdbfe') };
import { DeviceStageCarousel } from './DeviceStageCarousel.tsx';

/**
 * A phone showing a page at a real phone's size, shrunk to fit and centred. With more than one page,
 * a button under it swings the phone round to the next.
 */
const meta = {
  component: DeviceStageCarousel,
  title: 'Demo/DeviceStage/Carousel',
  // No docs page: it shows every story inline, in one page, where what's fixed to the screen (a drawer, a sheet) or fills its height covers the page rather than its own story.
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="flex h-dvh overflow-hidden p-4">
        <Story />
      </div>
    ),
  ],
  args: { devices: [EMCEE] },
} satisfies Meta<typeof DeviceStageCarousel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One page, and no switch. */
export const OneScreen: Story = {
  name: 'One-screen',
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button', { name: /^Switch to/ })).toBeNull();
  },
};

/** Two pages, each phone its own colour, and a switch between them. */
export const TwoScreen: Story = {
  name: 'Two-screen',
  args: {
    devices: [EMCEE, PARTICIPANT],
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Switch to participant' })).toBeVisible();
  },
};

/** How long a story waits for a slide to finish: generous, as animations crawl while other stories run. */
const SETTLE_MS = 10_000;

/** Where `element`'s middle is, side to side. */
function centreOf(element: Element): number {
  const { left, width } = element.getBoundingClientRect();
  return left + width / 2;
}

/** The phone, once it has stopped sliding; null while it slides. */
function stillPhone(canvasElement: HTMLElement): Element | null {
  return canvasElement.querySelector('[data-device-slide]:not([data-moving])');
}

/** The box that slides the device away and back. */
function slideOf(canvasElement: HTMLElement): HTMLElement {
  const slide = canvasElement.querySelector<HTMLElement>('[data-device-slide]');
  if (!slide) {
    throw new Error('expected the sliding box');
  }
  return slide;
}

/** Two phones and a projection screen: the button cycles through them all and back to the first. */
export const ThreeScreen: Story = {
  name: 'Three-screen',
  args: {
    devices: [EMCEE, PARTICIPANT, PRESENTATION],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /^Switch to/ });
    // The button stays put whichever device is showing, a phone or the shorter projector: measured once the stage has laid out.
    await waitFor(() => expect(canvas.getByRole('figure').getBoundingClientRect().height).toBeGreaterThan(100), { timeout: SETTLE_MS });
    const { top } = button.getBoundingClientRect();
    const middle = centreOf(button);
    for (const [showing, next] of [
      ['Participant', 'presentation'],
      ['Presentation', 'emcee'],
      ['Emcee', 'participant'],
    ]) {
      await userEvent.click(button);
      await waitFor(() => expect(stillPhone(canvasElement)).toBeTruthy(), { timeout: SETTLE_MS });
      await expect(canvas.getByRole('figure', { name: new RegExp(`^${showing}`) })).toBeVisible();
      await expect(button).toHaveTextContent(`Switch to ${next}`);
      // Its label (and so its width) changes, but not its middle.
      await expect({ middle: Math.round(centreOf(button)), showing, top: Math.round(button.getBoundingClientRect().top) }).toEqual({
        middle: Math.round(middle),
        showing,
        top: Math.round(top),
      });
    }
  },
};

/** Centred in the space it's given, top to bottom, as well as side to side. */
export const Centred: Story = {
  args: {
    devices: [EMCEE, PARTICIPANT],
  },
  play: async ({ canvasElement }) => {
    const stage = canvasElement.querySelector(':scope > div > div');
    const phone = slideOf(canvasElement).parentElement;
    if (!stage || !phone) {
      throw new Error('expected the stage and the phone');
    }
    const outer = stage.getBoundingClientRect();
    const inner = phone.getBoundingClientRect();
    await expect(Math.abs(inner.top - outer.top - (outer.bottom - inner.bottom))).toBeLessThan(2);
  },
};

/** A second press as the phone slides back is ignored, rather than leaving it off the side of the page. */
export const PressedAgainMidSlide: Story = {
  name: 'Pressed again mid-slide',
  args: {
    devices: [EMCEE, PARTICIPANT],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /^Switch to/ });
    await userEvent.click(button);
    await waitFor(() => expect(canvas.getByRole('figure', { name: "Participant's phone" })).toBeVisible(), { timeout: SETTLE_MS });
    await userEvent.click(button);
    // Back where it started: its left edge within the stage, not off past the right of it.
    const stage = canvasElement.getBoundingClientRect();
    await waitFor(() => expect(canvas.getByRole('figure').getBoundingClientRect().right).toBeLessThanOrEqual(stage.right), { timeout: SETTLE_MS });
    await expect(canvas.getByRole('figure', { name: "Participant's phone" })).toBeVisible();
  },
};

/** Sliding away, the device goes right off the window, however far from its edge the stage sits. */
export const LeavesTheWindow: Story = {
  args: {
    devices: [EMCEE, PARTICIPANT],
    className: 'justify-start',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = slideOf(canvasElement);
    const left = slider.getBoundingClientRect().left;
    await userEvent.click(canvas.getByRole('button', { name: /^Switch to/ }));
    const slide = Number.parseFloat(slider.style.translate);
    await expect(left + slide).toBeGreaterThan(document.documentElement.clientWidth);
    await waitFor(() => expect(stillPhone(canvasElement)).toBeTruthy(), { timeout: SETTLE_MS });
  },
};
