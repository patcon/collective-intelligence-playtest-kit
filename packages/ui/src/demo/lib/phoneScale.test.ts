import { describe, expect, it } from 'vitest';
import { PHONE_BEZEL, PHONE_VIEWPORT, phoneScale } from './phoneScale.ts';

const fullWidth = PHONE_VIEWPORT.width + 2 * PHONE_BEZEL;
const fullHeight = PHONE_VIEWPORT.height + 2 * PHONE_BEZEL;

describe('phoneScale', () => {
  it('never enlarges the phone past life size', () => {
    expect(phoneScale({ height: 4000, width: 4000 })).toBe(1);
  });

  it('shrinks to fit the height when that is what runs out', () => {
    expect(phoneScale({ height: fullHeight / 2, width: 4000 })).toBe(0.5);
  });

  it('shrinks to fit the width when that is what runs out', () => {
    expect(phoneScale({ height: 4000, width: fullWidth / 4 })).toBe(0.25);
  });

  it('is zero before there is any room measured', () => {
    expect(phoneScale({ height: 0, width: 0 })).toBe(0);
  });
});
