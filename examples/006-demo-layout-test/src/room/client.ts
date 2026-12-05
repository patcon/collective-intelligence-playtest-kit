import { createRoomClient } from '@playtest-kit/common';
import { AGENT, parseToClient } from './protocol.ts';
import type { ClientMessage, ToClient } from './protocol.ts';

/**
 * The provider and hooks for a `TallyRoom`, as any role: everyone hears the same tallies. Each
 * connection pings the room, which drops any that go quiet (see `TallyRoom.dropSilent`).
 */
export const tallyRoom = createRoomClient<ToClient, ClientMessage>({ agent: AGENT, heartbeat: true, parse: parseToClient });
