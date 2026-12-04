import { describe, expect, it } from 'vitest';
import { INITIAL_FLOATING_QR_STATE, parseFloatingQrState } from './floatingQrState.ts';

describe('parseFloatingQrState', () => {
  it('reads a state back', () => {
    const state = { background: true, open: true, placement: { left: 0.2, size: 0.3, top: 0.4 } };
    expect(parseFloatingQrState(state)).toEqual(state);
  });

  it.each([null, 'open', { ...INITIAL_FLOATING_QR_STATE, open: 'yes' }, { ...INITIAL_FLOATING_QR_STATE, placement: { left: 0.2 } }])('rejects %j', (value) => {
    expect(parseFloatingQrState(value)).toBeNull();
  });
});
