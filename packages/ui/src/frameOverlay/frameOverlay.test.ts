import { describe, expect, it } from 'vitest';
import { overlayCovered } from './frameOverlay.ts';

describe('overlayCovered', () => {
  it('reads whether a frame says it is covered', () => {
    expect(overlayCovered({ covered: true, type: 'playtest-kit:overlay' })).toBe(true);
    expect(overlayCovered({ covered: false, type: 'playtest-kit:overlay' })).toBe(false);
  });

  it.each([null, 'text', { type: 'other', covered: true }, { type: 'playtest-kit:overlay' }])('ignores %j', (data) => {
    expect(overlayCovered(data)).toBeNull();
  });
});
