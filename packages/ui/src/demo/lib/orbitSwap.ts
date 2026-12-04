import type { Placement } from './allDevicesLayout.ts';
import type { Dimensions } from '../types.ts';

/** How far the phones swing out from the straight line between their places, as a share of half its length. */
const SWING = 0.45;
/** How much bigger the phone passing in front gets at the middle of its swing, and the one behind smaller. */
const DEPTH = 0.12;
/** Frames along the way: enough for the curve to read as one. */
const STEPS = 12;

/**
 * The frames of a phone's swing from one place to the other as two phones switch places, circling
 * around one another: both turn the same way about the point between their places, so one passes in
 * front (lower, nearer, a little bigger) and the other behind (higher, further, a little smaller), as
 * if cycling round. `inFront` is for the one heading to the nearer place. `base` is the phone's
 * size before scaling, as a `Placement` scales it from its top left; the swing is of its centre.
 */
export function orbitSwap(from: Placement, to: Placement, base: Dimensions, inFront: boolean): Array<Placement> {
  const centreOf = (place: Placement) => ({ x: place.x + (base.width * place.scale) / 2, y: place.y + (base.height * place.scale) / 2 });
  const start = centreOf(from);
  const end = centreOf(to);
  const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  const half = { x: (end.x - start.x) / 2, y: (end.y - start.y) / 2 };
  // Square to the line between the places, pointing down the screen (nearer) for the phone in front, up for the one behind.
  const across = half.x >= 0 ? { x: -half.y, y: half.x } : { x: half.y, y: -half.x };
  const side = inFront ? SWING : -SWING;
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const t = step / STEPS;
    const along = -Math.cos(Math.PI * t);
    const out = Math.sin(Math.PI * t) * side;
    const scale = (from.scale + (to.scale - from.scale) * t) * (1 + Math.sin(Math.PI * t) * (inFront ? DEPTH : -DEPTH));
    const centre = { x: mid.x + half.x * along + across.x * out, y: mid.y + half.y * along + across.y * out };
    return { scale, x: centre.x - (base.width * scale) / 2, y: centre.y - (base.height * scale) / 2 };
  });
}
