/**
 * A heartbeat, so a room can tell a socket that's gone quiet from one that's still there. A socket's
 * close doesn't always reach the room: a page that's killed, or (in local dev) a relay between the
 * two that keeps its end open, leaves the room counting someone who's long gone.
 *
 * Clients send `PING` every `PING_EVERY_MS` (see `keepAlive`); the room answers with `PONG` without
 * waking (the Workers runtime's WebSocket auto-response, which also notes when each socket last
 * pinged), and every so often drops any socket silent for longer than `SILENT_AFTER_MS` (`isSilent`).
 * Lenient, since a browser slows a hidden tab's timers to as little as one a minute.
 */
export const PING = 'ping';
export const PONG = 'pong';
export const PING_EVERY_MS = 20_000;
export const SILENT_AFTER_MS = 90_000;

/**
 * Whether a socket that last pinged at `lastPingAt` (ms since the epoch; null if it never has) has
 * gone quiet by `now`. One that never pinged is let be: a client from before the heartbeat, or one
 * that's only just connected.
 */
export function isSilent(lastPingAt: number | null, now: number): boolean {
  return lastPingAt !== null && now - lastPingAt > SILENT_AFTER_MS;
}

/** What `keepAlive` needs of a socket: a `WebSocket`, or a reconnecting one such as `AgentClient`. */
export interface PingableSocket {
  readonly readyState: number;
  send(text: string): void;
  addEventListener(type: 'open', listener: () => void): void;
  removeEventListener(type: 'open', listener: () => void): void;
}

const OPEN = 1;

/** Pings the room over `socket` as soon as it opens (and reopens), then every `PING_EVERY_MS`. Returns a stop. */
export function keepAlive(socket: PingableSocket): () => void {
  const ping = () => {
    if (socket.readyState === OPEN) {
      socket.send(PING);
    }
  };
  ping();
  socket.addEventListener('open', ping);
  const timer = setInterval(ping, PING_EVERY_MS);
  return () => {
    clearInterval(timer);
    socket.removeEventListener('open', ping);
  };
}
