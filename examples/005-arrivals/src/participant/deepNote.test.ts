import { describe, expect, it } from 'vitest';
import { followGain, noteCue } from './deepNote.ts';

describe('noteCue', () => {
  it('follows while people arrive, and carries on into a climb from Arriving', () => {
    expect(noteCue('arriving', null)).toBe('follow');
    expect(noteCue('climb', 'arriving')).toBe('follow');
    expect(noteCue('climb', 'climb')).toBe('follow');
  });

  it('starts over after the finale or the activity, rather than gliding back', () => {
    expect(noteCue('climb', 'finale')).toBe('restart');
    expect(noteCue('climb', 'activity')).toBe('restart');
    expect(noteCue('arriving', 'finale')).toBe('restart');
  });

  it('plays the finale once, and lets it ring out into the activity', () => {
    expect(noteCue('finale', 'climb')).toBe('finale');
    expect(noteCue('finale', 'finale')).toBe('none');
    expect(noteCue('activity', 'finale')).toBe('none');
  });

  it('stays silent for a phone that starts on the activity', () => {
    expect(noteCue('activity', null)).toBe('silence');
    expect(noteCue('activity', 'activity')).toBe('none');
  });
});

describe('followGain', () => {
  it('is silent in an empty room without sound before the first join', () => {
    expect(followGain(0, false)).toBe(0);
  });

  it('plays the opening quietly with it, and swells from there to the same full volume', () => {
    expect(followGain(0, true)).toBeGreaterThan(0);
    expect(followGain(0.05, true)).toBeGreaterThan(followGain(0, true));
    expect(followGain(1, true)).toBe(followGain(1, false));
  });
});
