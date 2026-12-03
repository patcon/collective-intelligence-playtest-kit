import { createRoomClient } from '@playtest-kit/common';
import { AGENT, parseToClient } from './protocol.ts';
import type { ClientMessage, ToClient } from './protocol.ts';

/** The provider and hooks for a `TallyRoom`, as either role: everyone hears the same tallies. */
export const tallyRoom = createRoomClient<ToClient, ClientMessage>({ agent: AGENT, parse: parseToClient });
