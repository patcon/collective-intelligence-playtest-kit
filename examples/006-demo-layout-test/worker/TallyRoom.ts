import { PING, PONG, isSilent, roleFromUrl, roleOf } from '@playtest-kit/common/server';
import { Agent } from 'agents';
import type { Connection, ConnectionContext, WSMessage } from 'agents';
import { eventFor, isRole, parseClientMessage } from '../src/room/protocol.ts';
import type { Role, ToClient } from '../src/room/protocol.ts';
import { isPresentationMode } from '../src/room/presentationMode.ts';
import { INITIAL_TALLY, reduce } from '../src/room/tallyRoom.ts';
import type { TallyEvent, TallyState } from '../src/room/tallyRoom.ts';

/** The room reads no bindings from its env. */
type RoomEnv = object;

/** How often, while anyone's connected, the room looks for sockets gone quiet (see `dropSilent`). */
const SWEEP_EVERY_SECONDS = 30;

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
   * Clients' pings are answered without waking the room (see `dropSilent`).
   */
  onStart(): void {
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG));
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

  async onConnect(connection: Connection): Promise<void> {
    if (roleOfConnection(connection) === 'participant') {
      this.apply({ id: connection.id, type: 'join' });
    }
    connection.send(this.message());
    // Recurring schedules are deduplicated, so this starts the sweep only if it isn't running.
    await this.scheduleEvery(SWEEP_EVERY_SECONDS, 'dropSilent');
  }

  /**
   * Closes every socket that's stopped pinging, and has its participant leave, as if it had closed
   * itself: its close never reached the room (a killed page, or a dev server's relay holding its end
   * open). Once no one's left, the sweep stops, until someone connects again.
   */
  async dropSilent(): Promise<void> {
    const now = Date.now();
    for (const connection of this.getConnections()) {
      const lastPing = this.ctx.getWebSocketAutoResponseTimestamp(connection)?.getTime() ?? null;
      if (connection.readyState === WebSocket.OPEN && isSilent(lastPing, now)) {
        connection.close(4000, 'Stopped pinging');
        this.onClose(connection);
      }
    }
    const anyoneHere = [...this.getConnections()].some((connection) => connection.readyState === WebSocket.OPEN);
    if (!anyoneHere) {
      for (const schedule of await this.listSchedules({ type: 'interval' })) {
        await this.cancelSchedule(schedule.id);
      }
    }
  }

  /** A reload can open the new socket before the old one closes; only the last to go counts as leaving. */
  onClose(connection: Connection): void {
    if (roleOfConnection(connection) === 'participant' && !this.participantIds().includes(connection.id)) {
      this.apply({ id: connection.id, type: 'leave' });
    }
  }

  onMessage(connection: Connection, message: WSMessage): void {
    const msg = typeof message === 'string' ? parseClientMessage(message) : null;
    const event = msg && eventFor(msg, roleOfConnection(connection), connection.id);
    if (event) {
      this.apply(event);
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
