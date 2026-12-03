import { describe, expect, it } from 'vitest';
import { nextColorMode, parseColorMode, resolveColorMode } from './colorMode.ts';

describe('parseColorMode', () => {
  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
    ['auto', 'auto'],
    [null, 'auto'],
    ['sepia', 'auto'],
  ])('reads %s as %s', (value, mode) => {
    expect(parseColorMode(value)).toBe(mode);
  });
});

describe('resolveColorMode', () => {
  it('follows the device in auto', () => {
    expect(resolveColorMode('auto', true)).toBe('dark');
    expect(resolveColorMode('auto', false)).toBe('light');
  });

  it('ignores the device for a fixed pick', () => {
    expect(resolveColorMode('light', true)).toBe('light');
    expect(resolveColorMode('dark', false)).toBe('dark');
  });
});

describe('nextColorMode', () => {
  it('cycles auto → light → dark → auto', () => {
    expect([nextColorMode('auto'), nextColorMode('light'), nextColorMode('dark')]).toEqual(['light', 'dark', 'auto']);
  });
});
