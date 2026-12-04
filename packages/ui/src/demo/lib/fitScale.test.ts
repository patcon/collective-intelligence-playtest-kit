import { describe, expect, it } from 'vitest';
import { PROJECTOR_VIEWPORT } from './deviceSizes.ts';
import { fitScale, fittedSize } from './fitScale.ts';

const SIZE = { height: 800, width: 400 };

describe('fitScale', () => {
  it('never enlarges past life size', () => {
    expect(fitScale(SIZE, { height: 4000, width: 4000 })).toBe(1);
  });

  it('shrinks to fit the height when that is what runs out', () => {
    expect(fitScale(SIZE, { height: 400, width: 4000 })).toBe(0.5);
  });

  it('shrinks to fit the width when that is what runs out', () => {
    expect(fitScale(SIZE, { height: 4000, width: 100 })).toBe(0.25);
  });

  it('is zero before there is any room measured', () => {
    expect(fitScale(SIZE, { height: 0, width: 0 })).toBe(0);
  });
});

describe('fittedSize', () => {
  it('keeps the shape while shrinking', () => {
    expect(fittedSize(SIZE, { height: 400, width: 4000 })).toEqual({ height: 400, width: 200 });
  });
});

describe('PROJECTOR_VIEWPORT', () => {
  it('lays the screen out at 16:9', () => {
    expect(PROJECTOR_VIEWPORT.width / PROJECTOR_VIEWPORT.height).toBeCloseTo(16 / 9);
  });
});
