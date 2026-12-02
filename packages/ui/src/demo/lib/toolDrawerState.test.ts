import { describe, expect, it } from 'vitest';
import { reduceToolDrawer } from './toolDrawerState.ts';
import type { ToolsDrawerState } from './toolDrawerState.ts';

describe('reduceToolDrawer', () => {
  it.each<[ToolsDrawerState, ToolsDrawerState]>([
    ['hidden', 'open'],
    ['peek', 'open'],
    ['open', 'hidden'],
  ])('the gear takes the drawer from %s to %s', (from, to) => {
    expect(reduceToolDrawer(from, { type: 'toggled' })).toBe(to);
  });

  it('moves the drawer to where it settles, unless it has just closed', () => {
    expect(reduceToolDrawer('open', { state: 'peek', type: 'snapped' })).toBe('peek');
    const closed = reduceToolDrawer('open', { state: 'hidden', type: 'set' });
    expect(reduceToolDrawer(closed, { state: 'peek', type: 'snapped' })).toBe('hidden');
  });

  it('can be set directly', () => {
    expect(reduceToolDrawer('hidden', { state: 'peek', type: 'set' })).toBe('peek');
  });
});
