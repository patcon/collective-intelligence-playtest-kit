import { describe, expect, it } from 'vitest';
import { ARRIVAL_SHAPES, arrivalOffsets, arrivedBy, seededRng } from './arrivalSchedule.ts';

const DURATION = 60_000;

describe('arrivalOffsets', () => {
  it.each(ARRIVAL_SHAPES)('gives %s arrivals in order, one per person, within the window', (shape) => {
    const offsets = arrivalOffsets(200, DURATION, shape, seededRng(1));
    expect(offsets).toHaveLength(200);
    expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
    expect(offsets.every((t) => t >= 0 && t < DURATION)).toBe(true);
  });

  it('is repeatable from a seed', () => {
    expect(arrivalOffsets(20, DURATION, 'bell', seededRng(7))).toEqual(arrivalOffsets(20, DURATION, 'bell', seededRng(7)));
  });

  it.each([
    ['bell', 0.4, 0.6],
    ['rush', 0, 0.25],
    ['steady', 0.45, 0.55],
  ] as const)('puts the median %s arrival between %d and %d of the window', (shape, low, high) => {
    const offsets = arrivalOffsets(1001, DURATION, shape, seededRng(3));
    const median = (offsets[500] ?? 0) / DURATION;
    expect(median).toBeGreaterThan(low);
    expect(median).toBeLessThan(high);
  });
});

describe('arrivedBy', () => {
  it.each([
    [-1, 0],
    [0, 1],
    [150, 2],
    [10_000, 3],
  ])('counts arrivals at %d ms as %d', (elapsed, count) => {
    expect(arrivedBy([0, 100, 200], elapsed)).toBe(count);
  });
});
