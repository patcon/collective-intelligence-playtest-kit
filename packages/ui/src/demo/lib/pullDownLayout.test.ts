import { describe, expect, it } from 'vitest';
import { projectorScreenHeight } from './projectorBox.ts';
import { PHONE_OVERLAP, phoneScaleUnderScreen } from './pullDownLayout.ts';

// The desktop demo's stage column: 28rem wide, on a laptop's screen.
const AREA = { height: 900, width: 448 };

describe('phoneScaleUnderScreen', () => {
  it("brings the phone's top just up over the screen's bottom edge", () => {
    const screen = projectorScreenHeight(AREA);
    const phoneTop = AREA.height * (1 - phoneScaleUnderScreen(AREA));
    expect(phoneTop).toBeCloseTo(screen * (1 - PHONE_OVERLAP));
    expect(phoneTop).toBeLessThan(screen);
  });

  it('shrinks the phone, but not away', () => {
    const scale = phoneScaleUnderScreen(AREA);
    expect(scale).toBeGreaterThan(0.5);
    expect(scale).toBeLessThan(1);
  });

  it('counts from where the stage starts, below the top of the area', () => {
    const scale = phoneScaleUnderScreen(AREA, 32);
    const phoneTop = AREA.height - (AREA.height - 32) * scale;
    expect(phoneTop).toBeCloseTo(projectorScreenHeight(AREA) * (1 - PHONE_OVERLAP));
  });

  it('leaves the phone be before there is any room measured', () => {
    expect(phoneScaleUnderScreen({ height: 0, width: 0 })).toBe(1);
  });
});
