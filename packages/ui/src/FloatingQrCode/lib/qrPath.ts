import { encode } from 'uqr';

/** A QR code as an SVG path, one unit per module, for a `viewBox` of `0 0 size size`. */
export interface QrPath {
  size: number;
  d: string;
}

/**
 * `text` as a QR code's dark modules, in a path to fill with any colour, `border` modules of quiet
 * zone included in `size`. Filled with the text colour, it inverts with the colour mode.
 */
export function qrPath(text: string, border = 2): QrPath {
  const { data } = encode(text, { border });
  const squares = data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1z`] : [])));
  return { d: squares.join(''), size: data.length };
}
