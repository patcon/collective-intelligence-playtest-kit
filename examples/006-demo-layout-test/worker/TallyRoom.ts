import { roleFromUrl, roleOf } from '@playtest-kit/common/server';
import { Agent } from 'agents';
import type { Connection, ConnectionContext, WSMessage } from 'agents';
import { isRole, parseClientMessage } from '../src/room/protocol.ts';
import type { Role, ToClient } from '../src/room/protocol.ts';
import { isPresentationMode } from '../src/room/presentationMode.ts';
import { INITIAL_TALLY, reduce } from '../src/room/tallyRoom.ts';
import type { TallyEvent, TallyState } from '../src/room/tallyRoom.ts';

/** The room reads no bindings from its env. */
type RoomEnv = object;

/**
 * The tap counter's room. Its logic is the pure `reduce` in `src/room/tallyRoom.ts`; this turns
 * socket events into reducer events, keeps the result with `setState` (so it outlasts hibernation),
 * and sends everyone the tallies after every change.
 */
export class TallyRoom extends Agent<RoomEnv, TallyState> {
  initialState: TallyState = INITIAL_TALLY;

  getConnectionTags(_connection: Connection, ctx: ConnectionContext): Array<string> {
    return [roleFromUrl(ctx.request.url, isRole, 'participant')];
  }

  /** Also keeps `setState` from broadcasting the state: the room sends its own message. */
  shouldSendProtocolMessages(): boolean {
    return false;
  }

  /**
   * After a restart the sockets are gone without a close: anyone not here now has left. State kept
   * from before rooms had a presentation mode gets the initial one, or clients would reject the tallies.
   */
  onStart(): void {
    if (!isPresentationMode(this.state.presentation)) {
      this.setState({ ...this.state, presentation: INITIAL_TALLY.presentation });
    }
    const live = new Set(this.participantIds());
    for (const tally of this.state.people) {
      if (tally.connected && !live.has(tally.id)) {
        this.apply({ id: tally.id, type: 'leave' });
      }
    }
  }

  onConnect(connection: Connection): void {
    if (roleOfConnection(connection) === 'participant') {
      this.apply({ id: connection.id, type: 'join' });
    }
    connection.send(this.message());
  }

  /** A reload can open the new socket before the old one closes; only the last to go counts as leaving. */
  onClose(connection: Connection): void {
    if (roleOfConnection(connection) === 'participant' && !this.participantIds().includes(connection.id)) {
      this.apply({ id: connection.id, type: 'leave' });
    }
  }

  onMessage(connection: Connection, message: WSMessage): void {
    const msg = typeof message === 'string' ? parseClientMessage(message) : null;
    const role = roleOfConnection(connection);
    if (msg?.type === 'increment' && role === 'participant') {
      this.apply({ id: connection.id, type: 'increment' });
    } else if (msg?.type === 'reset' && role === 'host') {
      this.apply({ type: 'reset' });
    } else if (msg?.type === 'presentation' && role === 'host') {
      this.apply({ mode: msg.mode, type: 'presentation' });
    }
  }

  private apply(event: TallyEvent): void {
    const next = reduce(this.state, event);
    if (next !== this.state) {
      this.setState(next);
      this.broadcast(this.message());
    }
  }

  private message(): string {
    const msg: ToClient = { people: this.state.people, presentation: this.state.presentation, type: 'tally' };
    return JSON.stringify(msg);
  }

  /** The ids of participant sockets that are open now. */
  private participantIds(): Array<string> {
    return [...this.getConnections('participant')].flatMap((c) => (c.readyState === WebSocket.OPEN ? [c.id] : []));
  }
}

function roleOfConnection(connection: Connection): Role {
  return roleOf(connection, isRole, 'participant');
}
