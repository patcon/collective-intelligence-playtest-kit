import { describe, expect, it } from 'vitest';
import { demoLayoutsFrom } from './demoLayouts.ts';

describe('demoLayoutsFrom', () => {
  it('reads the layouts the query string asks for', () => {
    expect(demoLayoutsFrom('?desktop=pull-down-screen&mobile=tabs')).toEqual({ desktop: 'pull-down-screen', mobile: 'tabs' });
    expect(demoLayoutsFrom('?room=abc&desktop=all-devices')).toEqual({ desktop: 'all-devices', mobile: 'tool-drawer' });
  });

  it('is a carousel with the tool drawer when none is asked for', () => {
    expect(demoLayoutsFrom('')).toEqual({ desktop: 'carousel', mobile: 'tool-drawer' });
  });

  it('falls back for each one asked for that we do not have', () => {
    expect(demoLayoutsFrom('?desktop=sideways&mobile=tabs')).toEqual({ desktop: 'carousel', mobile: 'tabs' });
    expect(demoLayoutsFrom('?desktop=carousel&mobile=sideways')).toEqual({ desktop: 'carousel', mobile: 'tool-drawer' });
  });
});
