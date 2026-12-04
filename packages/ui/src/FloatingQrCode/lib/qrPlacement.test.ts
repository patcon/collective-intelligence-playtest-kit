import { describe, expect, it } from 'vitest';
import { boxOf, DEFAULT_QR_PLACEMENT, MIN_QR_SIZE, moved, parseQrPlacement, placementOf, resized } from './qrPlacement.ts';

const AREA = { height: 600, width: 1000 };

describe('boxOf', () => {
  it('puts the default in the bottom right corner, a third of the shorter side across, clear of the edges', () => {
    expect(boxOf(DEFAULT_QR_PLACEMENT, AREA)).toEqual({ left: 788, size: 200, top: 388 });
  });

  it('keeps its place, in shares, as the area changes', () => {
    const placement = { left: 0.1, size: 0.25, top: 0.5 };
    expect(boxOf(placement, AREA)).toEqual({ left: 100, size: 150, top: 300 });
    expect(boxOf(placement, { height: 1200, width: 2000 })).toEqual({ left: 200, size: 300, top: 600 });
  });
});

describe('moved', () => {
  it('moves by the pixels given', () => {
    const placement = { left: 0.1, size: 0.25, top: 0.1 };
    expect(boxOf(moved(placement, 50, -20, AREA), AREA)).toEqual({ left: 150, size: 150, top: 40 });
  });

  it('stops short of the edges', () => {
    const placement = { left: 0.1, size: 0.25, top: 0.1 };
    expect(boxOf(moved(placement, -500, 5000, AREA), AREA)).toEqual({ left: 12, size: 150, top: 438 });
  });
});

describe('resized', () => {
  it('grows from its top left corner', () => {
    const placement = { left: 0.1, size: 0.25, top: 0.1 };
    expect(boxOf(resized(placement, 50, AREA), AREA)).toEqual({ left: 100, size: 200, top: 60 });
  });

  it('stays readable, and no bigger than the room inside the edges', () => {
    const placement = { left: 0.1, size: 0.25, top: 0.1 };
    expect(boxOf(resized(placement, -1000, AREA), AREA).size).toBe(MIN_QR_SIZE);
    expect(boxOf(resized(placement, 5000, AREA), AREA)).toEqual({ left: 100, size: 576, top: 12 });
  });
});

describe('placementOf', () => {
  it('leaves the placement be before the area is measured', () => {
    expect(placementOf({ left: 10, size: 100, top: 10 }, { height: 0, width: 0 }, DEFAULT_QR_PLACEMENT)).toBe(DEFAULT_QR_PLACEMENT);
  });
});

describe('parseQrPlacement', () => {
  it('reads a placement back', () => {
    expect(parseQrPlacement({ left: 0.2, size: 0.3, top: 0.4 })).toEqual({ left: 0.2, size: 0.3, top: 0.4 });
  });

  it.each([null, 'left', { left: 0.2, top: 0.4 }, { left: 2, size: 0.3, top: 0.4 }, { left: 0.2, size: 0, top: 0.4 }])('rejects %j', (value) => {
    expect(parseQrPlacement(value)).toBeNull();
  });
});
