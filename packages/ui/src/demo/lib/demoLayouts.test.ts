import { describe, expect, it } from 'vitest';
import { demoLayoutsFrom } from './demoLayouts.ts';

describe('demoLayoutsFrom', () => {
  it('reads the layouts the query string asks for', () => {
    expect(demoLayoutsFrom('?desktop=pull-down-screen&mobile=tool-drawer')).toEqual({ desktop: 'pull-down-screen', mobile: 'tool-drawer' });
    expect(demoLayoutsFrom('?room=abc&desktop=all-devices')).toEqual({ desktop: 'all-devices', mobile: 'tabs' });
  });

  it('is a carousel with tabs when none is asked for', () => {
    expect(demoLayoutsFrom('')).toEqual({ desktop: 'carousel', mobile: 'tabs' });
  });

  it('falls back for each one asked for that we do not have', () => {
    expect(demoLayoutsFrom('?desktop=sideways&mobile=tool-drawer')).toEqual({ desktop: 'carousel', mobile: 'tool-drawer' });
    expect(demoLayoutsFrom('?desktop=carousel&mobile=sideways')).toEqual({ desktop: 'carousel', mobile: 'tabs' });
  });
});
