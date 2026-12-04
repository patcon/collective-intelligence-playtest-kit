import { describe, expect, it } from 'vitest';
import { qrKeyAction } from './qrKeys.ts';

describe('qrKeyAction', () => {
  it.each([
    ['ArrowLeft', false, { move: [-8, 0] }],
    ['ArrowDown', true, { move: [0, 48] }],
    ['+', false, { resize: 16 }],
    ['=', false, { resize: 16 }],
    ['-', false, { resize: -16 }],
    ['Escape', false, 'hide'],
    ['a', false, null],
  ] as const)('%s (Shift: %s) → %j', (key, shift, action) => {
    expect(qrKeyAction(key, shift)).toEqual(action);
  });
});
