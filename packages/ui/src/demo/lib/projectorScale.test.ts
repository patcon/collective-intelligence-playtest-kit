import { describe, expect, it } from 'vitest';
import { PROJECTOR_BEZEL, PROJECTOR_STAND, PROJECTOR_VIEWPORT, projectorScale } from './projectorScale.ts';

const fullWidth = PROJECTOR_VIEWPORT.width + 2 * PROJECTOR_BEZEL;
const fullHeight = PROJECTOR_VIEWPORT.height + 2 * PROJECTOR_BEZEL + PROJECTOR_STAND.height;

describe('projectorScale', () => {
  it('lays the screen out at 16:9', () => {
    expect(PROJECTOR_VIEWPORT.width / PROJECTOR_VIEWPORT.height).toBeCloseTo(16 / 9);
  });

  it('never enlarges the screen past life size', () => {
    expect(projectorScale({ height: 4000, width: 4000 })).toBe(1);
  });

  it('shrinks to fit the width of a phone-sized column', () => {
    expect(projectorScale({ height: 4000, width: fullWidth / 4 })).toBe(0.25);
  });

  it('shrinks to fit the height, stand included, when that is what runs out', () => {
    expect(projectorScale({ height: fullHeight / 2, width: 4000 })).toBe(0.5);
  });

  it('is zero before there is any room measured', () => {
    expect(projectorScale({ height: 0, width: 0 })).toBe(0);
  });
});
