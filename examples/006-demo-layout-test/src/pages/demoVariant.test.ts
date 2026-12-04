import { describe, expect, it } from 'vitest';
import { demoVariantFrom } from './demoVariant.ts';

describe('demoVariantFrom', () => {
  it('reads the variant the query string asks for, beside other parameters', () => {
    expect(demoVariantFrom('?variant=tool-drawer')).toBe('tool-drawer');
    expect(demoVariantFrom('?layout=pull-down&variant=tool-drawer')).toBe('tool-drawer');
  });

  it('is tabs when none is asked for, or one we have not', () => {
    expect(demoVariantFrom('')).toBe('tabs');
    expect(demoVariantFrom('?variant=sideways')).toBe('tabs');
  });
});
