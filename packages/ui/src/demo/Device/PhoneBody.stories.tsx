import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { PhoneBody } from './PhoneBody.tsx';

/**
 * A phone at a real phone's size, with a view drawn straight on its screen, as `002-matchmaking`'s
 * `/demo` shows the emcee's. `DevicePhone` puts a page in one instead, shrunk to fit.
 */
const meta = {
  component: PhoneBody,
  title: 'Demo/Device/PhoneBody',
  args: {
    address: 'https://example.com/emcee',
    children: (
      <ol className="flex flex-col gap-2 p-4">
        {Array.from({ length: 40 }, (_, index) => (
          <li key={index}>{`Item ${index + 1}`}</li>
        ))}
      </ol>
    ),
    label: "The emcee's phone",
  },
} satisfies Meta<typeof PhoneBody>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Life size; its address bar opens the address, and a view taller than the screen scrolls inside it. */
export const LifeSize: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const phone = canvas.getByRole('figure', { name: "The emcee's phone" }).getBoundingClientRect();
    await expect(phone.width).toBe(414);
    await expect(phone.height).toBe(868);
    await expect(canvas.getByRole('link', { name: /example\.com\/emcee/ })).toHaveAttribute('href', 'https://example.com/emcee');
    const screen = canvas.getByRole('list').parentElement;
    await expect(screen && screen.scrollHeight > screen.clientHeight).toBe(true);
  },
};
