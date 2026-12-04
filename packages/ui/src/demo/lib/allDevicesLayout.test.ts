import { describe, expect, it } from 'vitest';
import { allDevicesLayout, allDevicesScene } from './allDevicesLayout.ts';
import type { Placement } from './allDevicesLayout.ts';
import { phoneBox } from './phoneBox.ts';
import { projectorScreen } from './projectorBox.ts';

// The desktop demo's stage column: 28rem wide, on a laptop's screen.
const AREA = { height: 852, width: 448 };
const BASE = phoneBox(AREA);
const { top: SCREEN_TOP, height: SCREEN_HEIGHT } = projectorScreen(AREA);
const SCREEN_BOTTOM = SCREEN_TOP + SCREEN_HEIGHT;

/** Where a phone ends up, on the page. */
function boxOf({ x, y, scale }: Placement) {
  return { bottom: y + BASE.height * scale, left: x, right: x + BASE.width * scale, top: y };
}

describe('allDevicesLayout', () => {
  const layout = allDevicesLayout(AREA);
  const byScreen = boxOf(layout.byScreen);
  const inAudience = boxOf(layout.inAudience);

  it('stands the phone by the screen a little in front of its bottom edge, on the right', () => {
    expect(byScreen.top).toBeLessThan(SCREEN_BOTTOM);
    expect(byScreen.top).toBeGreaterThan(SCREEN_TOP + SCREEN_HEIGHT / 2);
    expect(byScreen.right).toBeCloseTo(AREA.width);
  });

  it('puts the phone in the audience bigger, at the bottom on the left', () => {
    expect(layout.inAudience.scale).toBeGreaterThan(layout.byScreen.scale);
    expect(inAudience.bottom).toBeCloseTo(AREA.height);
    expect(inAudience.left).toBe(0);
    expect(inAudience.bottom).toBeGreaterThan(byScreen.bottom);
  });

  it('keeps both phones inside the area', () => {
    for (const box of [byScreen, inAudience, boxOf(layout.alone)]) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(AREA.width + 0.001);
      expect(box.bottom).toBeLessThanOrEqual(AREA.height + 0.001);
    }
  });

  it('puts a phone on its own in the corner, as the lowered pull-down screen has it', () => {
    const alone = boxOf(layout.alone);
    expect(alone.top).toBeLessThan(SCREEN_BOTTOM);
    expect(alone.bottom).toBeCloseTo(AREA.height);
    expect(alone.right).toBeCloseTo(AREA.width);
  });

  it('shrinks everything to nothing before there is any room measured', () => {
    expect(allDevicesLayout({ height: 0, width: 0 }).inAudience.scale).toBe(0);
  });
});

describe('allDevicesScene', () => {
  it('takes the whole area at a laptop height', () => {
    expect(allDevicesScene(AREA)).toEqual(AREA);
  });

  it('stops short on a tall display, keeping the audience phone as big but nearer the screen', () => {
    const tall = { height: 1600, width: AREA.width };
    const scene = allDevicesScene(tall);
    expect(scene.height).toBeLessThan(tall.height);
    const capped = allDevicesLayout(scene);
    expect(capped.inAudience.scale).toBeCloseTo(allDevicesLayout(tall).inAudience.scale);
  });
});
