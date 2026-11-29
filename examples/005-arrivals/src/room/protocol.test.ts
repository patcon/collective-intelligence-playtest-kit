import { describe, expect, it } from 'vitest';
import { parseHostMessage, parseParticipantMessage, parseToHost, parseToParticipant } from './protocol.ts';

const plan = { durationMs: 30_000, people: 40, shape: 'bell' };

describe('parseHostMessage', () => {
  it.each([
    [{ phase: 'activity', type: 'phase' }, { phase: 'activity', type: 'phase' }],
    [{ type: 'simCancel' }, { type: 'simCancel' }],
    [{ type: 'resetDemo' }, { type: 'resetDemo' }],
    [{ source: 'connected', type: 'source' }, { source: 'connected', type: 'source' }],
    [{ soundBeforeJoin: false, type: 'soundBeforeJoin' }, { soundBeforeJoin: false, type: 'soundBeforeJoin' }],
    [{ sound: 'jungle', type: 'sound' }, { sound: 'jungle', type: 'sound' }],
    [{ showNumbers: false, type: 'showNumbers' }, { showNumbers: false, type: 'showNumbers' }],
    [{ type: 'visual', visual: 'sundownLightning' }, { type: 'visual', visual: 'sundownLightning' }],
    [{ threshold: 30, type: 'threshold' }, { threshold: 30, type: 'threshold' }],
    [{ plan, type: 'simStart' }, { plan, type: 'simStart' }],
  ])('reads %j', (raw, parsed) => {
    expect(parseHostMessage(JSON.stringify(raw))).toEqual(parsed);
  });

  it.each([
    { threshold: 0, type: 'threshold' },
    { threshold: 2.5, type: 'threshold' },
    { plan: { ...plan, shape: 'wobbly' }, type: 'simStart' },
    { plan: { ...plan, durationMs: 0 }, type: 'simStart' },
    { plan: { ...plan, people: 5000 }, type: 'simStart' },
    { type: 'ready' },
    { type: 'restart' },
    { type: 'next' },
    { phase: 'lobby', type: 'phase' },
    { source: 'everyone', type: 'source' },
    { soundBeforeJoin: 'yes', type: 'soundBeforeJoin' },
    { sound: 'rainforest', type: 'sound' },
    { sound: 'orchestraTuning', type: 'sound' },
    { type: 'visual', visual: 'strobe' },
    { showNumbers: 'no', type: 'showNumbers' },
  ])('rejects %j', (raw) => {
    expect(parseHostMessage(JSON.stringify(raw))).toBeNull();
  });
});

describe('parseParticipantMessage', () => {
  it('reads ready, and nothing else', () => {
    expect(parseParticipantMessage('{"type":"ready"}')).toEqual({ type: 'ready' });
    expect(parseParticipantMessage('{"type":"next"}')).toBeNull();
    expect(parseParticipantMessage('not json')).toBeNull();
  });
});

describe('room messages', () => {
  it('reads a participant view, and rejects an unknown phase', () => {
    const view = { count: 3, finales: 1, phase: 'activity', showNumbers: false, sound: 'jungle', soundBeforeJoin: true, threshold: 10, type: 'view', visual: 'sundownLightning' };
    expect(parseToParticipant(JSON.stringify(view))).toEqual(view);
    expect(parseToParticipant(JSON.stringify({ ...view, phase: 'lobby' }))).toBeNull();
  });

  it('reads a host snapshot with or without a simulation', () => {
    const snapshot = { connected: 3, phase: 'arriving', ready: 2, showNumbers: true, sim: null, sound: 'deepNote', soundBeforeJoin: false, source: 'ready', threshold: 10, visual: 'darkToLight' };
    const sim = { ...plan, arrived: 4, seed: 9, startedAt: 1000 };
    expect(parseToHost(JSON.stringify({ snapshot, type: 'snapshot' }))?.snapshot).toEqual(snapshot);
    expect(parseToHost(JSON.stringify({ snapshot: { ...snapshot, sim }, type: 'snapshot' }))?.snapshot.sim).toEqual(sim);
    expect(parseToHost(JSON.stringify({ snapshot: { ...snapshot, sim: { arrived: 1 } }, type: 'snapshot' }))).toBeNull();
  });
});
