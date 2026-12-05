import { useEffect } from 'react';
import { keepAlive } from '../../heartbeat/heartbeat.ts';
import type { PingableSocket } from '../../heartbeat/heartbeat.ts';

/** Pings the room over `socket` while `enabled` (see `keepAlive`), stopping when unmounted. */
export function useKeepAlive(enabled: boolean, socket: PingableSocket): void {
  useEffect(() => (enabled ? keepAlive(socket) : undefined), [enabled, socket]);
}
