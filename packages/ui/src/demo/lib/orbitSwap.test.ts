import { describe, expect, it } from 'vitest';
import { orbitSwap } from './orbitSwap.ts';

const BASE = { height: 200, width: 100 };
/** By the screen: small, up on the right. In the audience: bigger, down on the left. */
const BY_SCREEN = { scale: 0.5, x: 300, y: 100 };
const IN_AUDIENCE = { scale: 1, x: 0, y: 300 };

function centreOf(place: { x: number; y: number; scale: number }) {
  return { x: place.x + (BASE.width * place.scale) / 2, y: place.y + (BASE.height * place.scale) / 2 };
}

const forward = orbitSwap(BY_SCREEN, IN_AUDIENCE, BASE, true);
const back = orbitSwap(IN_AUDIENCE, BY_SCREEN, BASE, false);
const middle = (frames: typeof forward) => frames[Math.floor(frames.length / 2)];

describe('orbitSwap', () => {
  it('starts at one place and ends at the other', () => {
    expect(forward.at(0)).toMatchObject(BY_SCREEN);
    expect(forward.at(-1)?.x).toBeCloseTo(IN_AUDIENCE.x);
    expect(forward.at(-1)?.y).toBeCloseTo(IN_AUDIENCE.y);
    expect(forward.at(-1)?.scale).toBeCloseTo(IN_AUDIENCE.scale);
  });

  it('swings the phone heading into the audience out in front: lower, and bigger than on the way', () => {
    const straight = (centreOf(BY_SCREEN).y + centreOf(IN_AUDIENCE).y) / 2;
    const frame = middle(forward);
    expect(frame && centreOf(frame).y).toBeGreaterThan(straight);
    expect(frame?.scale).toBeGreaterThan((BY_SCREEN.scale + IN_AUDIENCE.scale) / 2);
  });

  it('swings the other behind: higher, and smaller than on the way', () => {
    const straight = (centreOf(BY_SCREEN).y + centreOf(IN_AUDIENCE).y) / 2;
    const frame = middle(back);
    expect(frame && centreOf(frame).y).toBeLessThan(straight);
    expect(frame?.scale).toBeLessThan((BY_SCREEN.scale + IN_AUDIENCE.scale) / 2);
  });

  it('circles both round the same point, on opposite sides of it', () => {
    const one = middle(forward);
    const other = middle(back);
    const mid = { x: (centreOf(BY_SCREEN).x + centreOf(IN_AUDIENCE).x) / 2, y: (centreOf(BY_SCREEN).y + centreOf(IN_AUDIENCE).y) / 2 };
    expect(one && other && (centreOf(one).x + centreOf(other).x) / 2).toBeCloseTo(mid.x);
    expect(one && other && (centreOf(one).y + centreOf(other).y) / 2).toBeCloseTo(mid.y);
  });
});
