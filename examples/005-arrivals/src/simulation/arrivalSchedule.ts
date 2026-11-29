/** A source of random numbers in [0, 1), such as `Math.random`. Injected, so tests can fix the outcome. */
export type Rng = () => number;

/** How simulated arrivals spread over the window. */
export type ArrivalShape = 'bell' | 'rush' | 'steady';

export const ARRIVAL_SHAPES: ReadonlyArray<ArrivalShape> = ['bell', 'rush', 'steady'];

export const SHAPE_LABELS: Record<ArrivalShape, string> = {
  bell: 'Bell: a trickle, a crowd, then stragglers',
  rush: 'Rush: most at the start, then a long tail',
  steady: 'Steady: evenly through the window',
};

const SHAPE_SET: ReadonlySet<unknown> = new Set<ArrivalShape>(ARRIVAL_SHAPES);

export function isArrivalShape(value: unknown): value is ArrivalShape {
  return SHAPE_SET.has(value);
}

/** Where in the window (0 to 1) the `i`th of `count` people arrives, before sorting. */
const SAMPLE: Record<ArrivalShape, (rng: Rng, i: number, count: number) => number> = {
  // The mean of three uniforms is close to a normal curve, but never leaves [0, 1).
  bell: (rng) => (rng() + rng() + rng()) / 3,
  rush: (rng) => rng() ** 2.5,
  steady: (rng, i, count) => (i + rng()) / count,
};

/** When each of `count` people arrives, in ms from the start, earliest first, all within `durationMs`. */
export function arrivalOffsets(count: number, durationMs: number, shape: ArrivalShape, rng: Rng): Array<number> {
  const offsets = Array.from({ length: count }, (_, i) => Math.floor(SAMPLE[shape](rng, i, count) * durationMs));
  return offsets.sort((a, b) => a - b);
}

/** How many of `offsets` (sorted) have arrived `elapsedMs` after the start. */
export function arrivedBy(offsets: ReadonlyArray<number>, elapsedMs: number): number {
  const next = offsets.findIndex((offset) => offset > elapsedMs);
  return next === -1 ? offsets.length : next;
}

/** A repeatable `Rng` (mulberry32): the same `seed` always gives the same sequence. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d_2b_79_f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}
