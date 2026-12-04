import { describe, expect, it } from 'vitest';
import { projectorScreen } from './projectorBox.ts';
import { PHONE_OVERLAP, phoneScaleUnderScreen } from './pullDownScreenLayout.ts';

// The desktop demo's stage column: 28rem wide, on a laptop's screen.
const AREA = { height: 900, width: 448 };

describe('phoneScaleUnderScreen', () => {
  it("brings the phone's top just up over the screen's bottom edge", () => {
    const screen = projectorScreen(AREA);
    const phoneTop = AREA.height * (1 - phoneScaleUnderScreen(AREA));
    expect(phoneTop).toBeCloseTo(screen.top + screen.height * (1 - PHONE_OVERLAP));
    expect(phoneTop).toBeLessThan(screen.top + screen.height);
  });

  it('shrinks the phone, but not away', () => {
    const scale = phoneScaleUnderScreen(AREA);
    expect(scale).toBeGreaterThan(0.5);
    expect(scale).toBeLessThan(1);
  });

  it('hangs the screen from where the stage starts, below the top of the area', () => {
    const scale = phoneScaleUnderScreen(AREA, 32);
    const phoneTop = AREA.height - (AREA.height - 32) * scale;
    const screen = projectorScreen({ height: AREA.height - 32, width: AREA.width });
    expect(phoneTop).toBeCloseTo(32 + screen.top + screen.height * (1 - PHONE_OVERLAP));
  });

  it('leaves the phone be before there is any room measured', () => {
    expect(phoneScaleUnderScreen({ height: 0, width: 0 })).toBe(1);
  });
});
