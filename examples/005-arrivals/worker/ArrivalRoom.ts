import { roleFromUrl, roleOf, sendToRole } from '@playtest-kit/common/server';
import { Agent } from 'agents';
import type { Connection, ConnectionContext, WSMessage } from 'agents';
import { arrivalCount, INITIAL_ROOM_STATE, PHASES, reduce, simOffsets, SOUNDS, VISUALS } from '../src/room/arrivalRoom.ts';
import type { RoomEvent, RoomState } from '../src/room/arrivalRoom.ts';
import { isRole, parseHostMessage, parseParticipantMessage } from '../src/room/protocol.ts';
import type { Role, ToHost, ToParticipant } from '../src/room/protocol.ts';

/** The room reads no bindings from its env. */
type RoomEnv = object;

/**
 * One arrivals room. All its logic is the pure `reduce` in `src/room/arrivalRoom.ts`; this class
 * turns socket events into reducer events, keeps the result with `setState`, and sends everyone
 * the count after every change. A simulation's arrivals are fixed by its seed and start time, so
 * the room only needs a timer for the next one, and can pick up where it was after a restart.
 */
export class ArrivalRoom extends Agent<RoomEnv, RoomState> {
  initialState: RoomState = INITIAL_ROOM_STATE;
  #timer: ReturnType<typeof setTimeout> | null = null;

  getConnectionTags(_connection: Connection, ctx: ConnectionContext): Array<string> {
    return [roleFromUrl(ctx.request.url, isRole, 'participant')];
  }

  /** Also keeps `setState` from broadcasting the state: the room sends views and snapshots itself. */
  shouldSendProtocolMessages(): boolean {
    return false;
  }

  /**
   * After a restart the sockets are gone without a close, so anyone counted who isn't here has left.
   * State an older build kept (missing a field this one keeps, or in a phase since dropped) starts over.
   */
  onStart(): void {
    if (!isCurrent(this.state)) {
      this.setState(INITIAL_ROOM_STATE);
    }
    const live = new Set(this.participantIds());
    for (const id of this.state.connected) {
      if (!live.has(id)) {
        this.apply({ id, type: 'leave' });
      }
    }
    this.tick();
  }

  onConnect(connection: Connection): void {
    if (roleOfConnection(connection) === 'participant') {
      this.apply({ id: connection.id, type: 'join' });
    }
    this.sendTo(connection);
  }

  /** A reload can open the new socket before the old one closes; only the last to go counts as leaving. */
  onClose(connection: Connection): void {
    if (roleOfConnection(connection) === 'participant' && !this.participantIds().includes(connection.id)) {
      this.apply({ id: connection.id, type: 'leave' });
    }
  }

  onMessage(connection: Connection, message: WSMessage): void {
    if (typeof message !== 'string') {
      return;
    }
    const role = roleOfConnection(connection);
    if (role === 'viewer') {
      return;
    }
    if (role === 'participant') {
      const msg = parseParticipantMessage(message);
      if (msg) {
        this.apply({ id: connection.id, type: msg.type });
      }
      return;
    }
    const msg = parseHostMessage(message);
    if (msg?.type === 'simStart') {
      this.apply({ now: Date.now(), plan: msg.plan, seed: Math.floor(Math.random() * 2 ** 32), type: 'simStart' });
      this.tick();
    } else if (msg) {
      this.apply(msg);
    }
  }

  /** Counts in whoever's time has come, then waits for the next arrival, if there is one. */
  private tick(): void {
    if (this.#timer !== null) {
      clearTimeout(this.#timer);
      this.#timer = null;
    }
    this.apply({ now: Date.now(), type: 'simTick' });
    const { sim } = this.state;
    const next = sim ? simOffsets(sim)[sim.arrived] : undefined;
    if (sim && next !== undefined) {
      this.#timer = setTimeout(() => this.tick(), Math.max(0, sim.startedAt + next - Date.now()));
    }
  }

  private apply(event: RoomEvent): void {
    const next = reduce(this.state, event);
    if (next !== this.state) {
      this.setState(next);
      this.publish();
    }
  }

  private publish(): void {
    sendToRole(this, 'host', this.snapshot());
    for (const role of ['participant', 'viewer'] as const) {
      for (const connection of this.getConnections(role)) {
        this.sendTo(connection);
      }
    }
  }

  private snapshot(): ToHost {
    const { connected, phase, ready, showNumbers, sim, sound, soundBeforeJoin, source, threshold, visual } = this.state;
    return { snapshot: { connected: connected.length, phase, ready: ready.length, showNumbers, sim, sound, soundBeforeJoin, source, threshold, visual }, type: 'snapshot' };
  }

  private sendTo(connection: Connection): void {
    const { finales, phase, showNumbers, sound, soundBeforeJoin, threshold, visual } = this.state;
    const view: ToParticipant = { count: arrivalCount(this.state), finales, phase, showNumbers, sound, soundBeforeJoin, threshold, type: 'view', visual };
    connection.send(JSON.stringify(roleOfConnection(connection) === 'host' ? this.snapshot() : view));
  }

  /** The ids of participant sockets that are open now. */
  private participantIds(): Array<string> {
    return [...this.getConnections('participant')].flatMap((c) => (c.readyState === WebSocket.OPEN ? [c.id] : []));
  }
}

/** Whether `state` has the shape this build keeps. */
function isCurrent(state: RoomState): boolean {
  return Array.isArray(state.connected) && Array.isArray(state.ready) && typeof state.finales === 'number' && typeof state.soundBeforeJoin === 'boolean' && typeof state.showNumbers === 'boolean' && SOUNDS.includes(state.sound) && VISUALS.includes(state.visual) && PHASES.includes(state.phase);
}

function roleOfConnection(connection: Connection): Role {
  return roleOf(connection, isRole, 'participant');
}
