import { describe, expect, it } from 'vitest';
import { participantCount } from './participantCount.ts';

describe('participantCount', () => {
  it.each([
    [0, '0 participants'],
    [1, '1 participant'],
    [10, '10 participants'],
  ])('%i: %s', (count, text) => {
    expect(participantCount(count)).toBe(text);
  });
});
