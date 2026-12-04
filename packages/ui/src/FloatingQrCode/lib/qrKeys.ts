/** What a key does to the QR code: move it, resize it, or put it away. */
export type QrKeyAction = { move: [dx: number, dy: number] } | { resize: number } | 'hide';

/** Pixels an arrow key moves the code, or Shift and an arrow key; and that `+` or `-` grows or shrinks it. */
const STEP = 8;
const BIG_STEP = 48;
const SIZE_STEP = 16;

/** What `key` (as a `KeyboardEvent`'s) does to the QR code, if anything: the arrows move it, `+` and `-` resize it, Escape puts it away. */
export function qrKeyAction(key: string, shift: boolean): QrKeyAction | null {
  const step = shift ? BIG_STEP : STEP;
  switch (key) {
    case 'ArrowLeft':
      return { move: [-step, 0] };
    case 'ArrowRight':
      return { move: [step, 0] };
    case 'ArrowUp':
      return { move: [0, -step] };
    case 'ArrowDown':
      return { move: [0, step] };
    // `=` is `+` without Shift, on most keyboards.
    case '+':
    case '=':
      return { resize: SIZE_STEP };
    case '-':
      return { resize: -SIZE_STEP };
    case 'Escape':
      return 'hide';
    default:
      return null;
  }
}
