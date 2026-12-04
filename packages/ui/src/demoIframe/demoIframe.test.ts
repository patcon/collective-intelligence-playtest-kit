import { describe, expect, it } from 'vitest';
import { demoPanelRequested } from './demoIframe.ts';

describe('demoPanelRequested', () => {
  it('reads which panel a frame asks for', () => {
    expect(demoPanelRequested({ panel: 'tools', type: 'playtest-kit:demo-panel' })).toBe('tools');
    expect(demoPanelRequested({ panel: 'info', type: 'playtest-kit:demo-panel' })).toBe('info');
  });

  it.each([null, 'tools', { panel: 'tools', type: 'other' }, { panel: 'settings', type: 'playtest-kit:demo-panel' }])('ignores %j', (data) => {
    expect(demoPanelRequested(data)).toBeNull();
  });
});
