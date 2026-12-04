import { describe, expect, it } from 'vitest';
import { eventFor, parseClientMessage, parseToClient } from './protocol.ts';

describe('parseClientMessage', () => {
  it('reads a presentation mode change', () => {
    expect(parseClientMessage(JSON.stringify({ mode: 'particles', type: 'presentation' }))).toEqual({ mode: 'particles', type: 'presentation' });
  });

  it('rejects an unknown or missing mode', () => {
    expect(parseClientMessage(JSON.stringify({ mode: 'fireworks', type: 'presentation' }))).toBeNull();
    expect(parseClientMessage(JSON.stringify({ type: 'presentation' }))).toBeNull();
  });

  it('still reads taps and resets', () => {
    expect(parseClientMessage('{"type":"increment"}')).toEqual({ type: 'increment' });
    expect(parseClientMessage('{"type":"reset"}')).toEqual({ type: 'reset' });
  });
});

describe('parseToClient', () => {
  const people = [{ connected: true, count: 2, id: 'a' }];

  it('reads the tallies with the presentation mode', () => {
    expect(parseToClient(JSON.stringify({ people, presentation: 'text-wayfinding', type: 'tally' }))).toEqual({
      people,
      presentation: 'text-wayfinding',
      type: 'tally',
    });
  });

  it('rejects an unknown or missing mode', () => {
    expect(parseToClient(JSON.stringify({ people, presentation: 'fireworks', type: 'tally' }))).toBeNull();
    expect(parseToClient(JSON.stringify({ people, type: 'tally' }))).toBeNull();
  });
});

describe('eventFor', () => {
  it('counts a participant’s tap as theirs, and no one else’s', () => {
    expect(eventFor({ type: 'increment' }, 'participant', 'a')).toEqual({ id: 'a', type: 'increment' });
    expect(eventFor({ type: 'increment' }, 'viewer', 'a')).toBeNull();
    expect(eventFor({ type: 'increment' }, 'host', 'a')).toBeNull();
  });

  it('lets only the host set the presentation or reset', () => {
    const presentation = { mode: 'particles', type: 'presentation' } as const;
    expect(eventFor(presentation, 'host', 'h')).toEqual(presentation);
    expect(eventFor(presentation, 'participant', 'a')).toBeNull();
    expect(eventFor(presentation, 'viewer', 'v')).toBeNull();
    expect(eventFor({ type: 'reset' }, 'host', 'h')).toEqual({ type: 'reset' });
    expect(eventFor({ type: 'reset' }, 'participant', 'a')).toBeNull();
  });
});
