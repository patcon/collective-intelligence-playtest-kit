import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isSimId } from '../room/protocol.ts';
import { SimulatedCrowd } from './SimulatedCrowd.ts';

function fakeRoom() {
  const sockets: Array<{ id: string; sent: Array<string>; closed: boolean }> = [];
  const connect = (id: string) => {
    const socket = { closed: false, id, sent: [] as Array<string> };
    sockets.push(socket);
    return { close: () => (socket.closed = true), send: (text: string) => socket.sent.push(text) };
  };
  return { connect, sockets };
}

describe('SimulatedCrowd', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('joins as many sims as asked, each with a sim id', () => {
    const room = fakeRoom();
    new SimulatedCrowd(room.connect).start(3);
    expect(room.sockets).toHaveLength(3);
    expect(room.sockets.every((s) => isSimId(s.id))).toBe(true);
  });

  it('has each sim keep tapping while running', () => {
    const room = fakeRoom();
    new SimulatedCrowd(room.connect, () => 0).start(2);
    vi.advanceTimersByTime(400 * 3);
    expect(room.sockets.map((s) => s.sent.length)).toEqual([3, 3]);
  });

  it('closes every sim and stops tapping on stop', () => {
    const room = fakeRoom();
    const crowd = new SimulatedCrowd(room.connect, () => 0);
    crowd.start(2);
    crowd.stop();
    vi.advanceTimersByTime(10_000);
    expect(room.sockets.every((s) => s.closed && s.sent.length === 0)).toBe(true);
    expect(crowd.getState()).toEqual({ running: false, size: 2 });
  });

  it('replaces the running sims when started again', () => {
    const room = fakeRoom();
    const crowd = new SimulatedCrowd(room.connect);
    crowd.start(2);
    crowd.start(1);
    expect(room.sockets.map((s) => s.closed)).toEqual([true, true, false]);
  });
});
