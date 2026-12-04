import { describe, expect, it } from 'vitest';
import { DEFAULT_PRESENTATION_MODE, isPresentationMode, PRESENTATION_MODES } from './presentationMode.ts';

describe('isPresentationMode', () => {
  it('accepts each mode', () => {
    expect(PRESENTATION_MODES.every(isPresentationMode)).toBe(true);
  });

  it('rejects anything else', () => {
    for (const value of ['text', 'present', '', null, undefined, 1, {}]) {
      expect(isPresentationMode(value)).toBe(false);
    }
  });

  it('defaults to the text, for wayfinding', () => {
    expect(DEFAULT_PRESENTATION_MODE).toBe('text-wayfinding');
  });
});
