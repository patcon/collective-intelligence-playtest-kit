import { afterEach, describe, expect, it, vi } from 'vitest';
import { PING, PING_EVERY_MS, SILENT_AFTER_MS, isSilent, keepAlive } from './heartbeat.ts';

describe('isSilent', () => {
  it('lets be a socket that pinged lately, or never has', () => {
    expect(isSilent(1000, 1000 + SILENT_AFTER_MS)).toBe(false);
    expect(isSilent(null, 1_000_000)).toBe(false);
  });

  it('marks a socket quiet for longer than the limit', () => {
    expect(isSilent(1000, 1001 + SILENT_AFTER_MS)).toBe(true);
  });
});

/** A socket that opens when told to, noting what it's sent. */
class FakeSocket {
  readyState = 0;
  readonly send = vi.fn<(text: string) => void>();
  private readonly listeners = new Set<() => void>();

  addEventListener(_type: 'open', listener: () => void): void {
    this.listeners.add(listener);
  }

  removeEventListener(_type: 'open', listener: () => void): void {
    this.listeners.delete(listener);
  }

  open(): void {
    this.readyState = 1;
    for (const listener of this.listeners) {
      listener();
    }
  }
}

describe('keepAlive', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('pings as the socket opens, then on a timer, until stopped', () => {
    vi.useFakeTimers();
    const socket = new FakeSocket();
    const stop = keepAlive(socket);
    expect(socket.send).not.toHaveBeenCalled();
    socket.open();
    expect(socket.send).toHaveBeenCalledWith(PING);
    vi.advanceTimersByTime(PING_EVERY_MS);
    expect(socket.send).toHaveBeenCalledTimes(2);
    stop();
    vi.advanceTimersByTime(PING_EVERY_MS);
    socket.open();
    expect(socket.send).toHaveBeenCalledTimes(2);
  });
});
