import { describe, expect, it } from 'vitest';
import { INITIAL_DEMO_PANELS, reduceDemoPanels } from './demoPanels.ts';
import type { ToolsDrawerState } from './demoPanels.ts';

const gear = { panel: 'tools', type: 'requested' } as const;

describe('reduceDemoPanels', () => {
  it.each<[ToolsDrawerState, ToolsDrawerState]>([
    ['hidden', 'open'],
    ['peek', 'open'],
    ['open', 'hidden'],
  ])('the gear takes the drawer from %s to %s', (from, to) => {
    expect(reduceDemoPanels({ ...INITIAL_DEMO_PANELS, tools: from }, gear).tools).toBe(to);
  });

  it('toggles the info dialog on request, leaving the drawer as it was', () => {
    const peeking = { ...INITIAL_DEMO_PANELS, tools: 'peek' } as const;
    const opened = reduceDemoPanels(peeking, { panel: 'info', type: 'requested' });
    expect(opened).toEqual({ info: true, tools: 'peek' });
    expect(reduceDemoPanels(opened, { panel: 'info', type: 'requested' }).info).toBe(false);
  });

  it('moves the drawer to where it settles, unless it has just closed', () => {
    const open = { ...INITIAL_DEMO_PANELS, tools: 'open' } as const;
    expect(reduceDemoPanels(open, { state: 'peek', type: 'snapped' }).tools).toBe('peek');
    const closed = reduceDemoPanels(open, { state: 'hidden', type: 'tools' });
    expect(reduceDemoPanels(closed, { state: 'peek', type: 'snapped' }).tools).toBe('hidden');
  });

  it('lets the shell set a panel directly', () => {
    expect(reduceDemoPanels(INITIAL_DEMO_PANELS, { state: 'peek', type: 'tools' }).tools).toBe('peek');
    expect(reduceDemoPanels(INITIAL_DEMO_PANELS, { open: true, type: 'info' }).info).toBe(true);
  });
});
