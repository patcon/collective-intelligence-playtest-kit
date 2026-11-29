import { createRoomClient } from '@playtest-kit/common';
import { AGENT, parseToHost, parseToParticipant } from './protocol.ts';
import type { HostMessage, ParticipantMessage, ToHost, ToParticipant } from './protocol.ts';

/** The provider and hooks for an `ArrivalRoom`, as a phone: hears the count and phase, says it's ready. */
export const participantRoom = createRoomClient<ToParticipant, ParticipantMessage>({ agent: AGENT, parse: parseToParticipant });

/** The provider and hooks for an `ArrivalRoom`, as the host: hears snapshots, sends the emcee's steps and the simulation. */
export const hostRoom = createRoomClient<ToHost, HostMessage>({ agent: AGENT, parse: parseToHost });
