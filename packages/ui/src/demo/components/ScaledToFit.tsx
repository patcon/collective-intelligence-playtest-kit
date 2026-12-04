import type { ReactNode } from 'react';
import { fitScale } from '../lib/fitScale.ts';
import type { Dimensions } from '../types.ts';

/**
 * `children` laid out at `size` and shrunk to fit `fit` (never enlarged), from the top left. It takes
 * up only its shrunk size, so what holds it can lay it out as it looks.
 */
export function ScaledToFit({ size, fit, children }: { size: Dimensions; fit: Dimensions; children: ReactNode }) {
  const scale = fitScale(size, fit);
  return (
    <div style={{ height: size.height * scale, width: size.width * scale }}>
      <div className="origin-top-left" style={{ height: size.height, transform: `scale(${scale})`, width: size.width }}>
        {children}
      </div>
    </div>
  );
}
