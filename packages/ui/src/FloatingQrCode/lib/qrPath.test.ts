import { encode } from 'uqr';
import { describe, expect, it } from 'vitest';
import { qrPath } from './qrPath.ts';

const URL = 'https://example.test/participate';

describe('qrPath', () => {
  it('draws one square per dark module', () => {
    const dark = encode(URL, { border: 2 }).data.flat().filter(Boolean).length;
    expect(qrPath(URL).d.match(/M/g)).toHaveLength(dark);
  });

  it('counts the quiet zone in its size', () => {
    expect(qrPath(URL, 4).size - qrPath(URL, 0).size).toBe(8);
  });

  it('leaves the quiet zone empty', () => {
    expect(qrPath(URL, 2).d).not.toMatch(/M[01] /);
  });
});
