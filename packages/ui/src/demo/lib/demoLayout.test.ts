import { describe, expect, it } from 'vitest';
import { demoLayoutFrom } from './demoLayout.ts';

describe('demoLayoutFrom', () => {
  it('reads the layout the query string asks for', () => {
    expect(demoLayoutFrom('?layout=pull-down-screen')).toBe('pull-down-screen');
    expect(demoLayoutFrom('?layout=all-devices')).toBe('all-devices');
    expect(demoLayoutFrom('?room=abc&layout=carousel')).toBe('carousel');
  });

  it('is a carousel when none is asked for', () => {
    expect(demoLayoutFrom('')).toBe('carousel');
  });

  it('is a carousel when the one asked for is not one we have', () => {
    expect(demoLayoutFrom('?layout=sideways')).toBe('carousel');
  });
});
