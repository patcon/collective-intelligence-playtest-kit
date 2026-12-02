import { simId } from '../room/protocol.ts';

/** A socket to the room for one sim, by id. */
export type ConnectSim = (id: string) => { send: (text: string) => void; close: () => void };

export interface CrowdState {
  running: boolean;
  size: number;
}

/** The longest and shortest a sim waits between taps, so the counts climb unevenly, as people's do. */
const TAP_DELAY_MS = { max: 3000, min: 400 };

const TAP = JSON.stringify({ type: 'increment' });

/**
 * Some simulated participants, each joining the room as a phone would and tapping at random
 * intervals, until stopped. Built for `useSyncExternalStore`: `subscribe` and `getState`.
 */
export class SimulatedCrowd {
  private state: CrowdState = { running: false, size: 0 };
  private readonly listeners = new Set<() => void>();
  private stops: Array<() => void> = [];

  constructor(
    private readonly connect: ConnectSim,
    private readonly random: () => number = Math.random,
  ) {}

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getState = (): CrowdState => this.state;

  /** Brings `size` sims into the room, replacing any already running. */
  start(size: number): void {
    this.stopAll();
    this.stops = Array.from({ length: size }, () => this.startSim());
    this.setState({ running: true, size });
  }

  /** Takes every sim out of the room. */
  stop(): void {
    this.stopAll();
    this.setState({ ...this.state, running: false });
  }

  dispose(): void {
    this.stopAll();
  }

  private startSim(): () => void {
    const socket = this.connect(simId());
    let timer: ReturnType<typeof setTimeout>;
    const tapLater = () => {
      const delay = TAP_DELAY_MS.min + this.random() * (TAP_DELAY_MS.max - TAP_DELAY_MS.min);
      timer = setTimeout(() => {
        socket.send(TAP);
        tapLater();
      }, delay);
    };
    tapLater();
    return () => {
      clearTimeout(timer);
      socket.close();
    };
  }

  private stopAll(): void {
    for (const stop of this.stops) {
      stop();
    }
    this.stops = [];
  }

  private setState(state: CrowdState): void {
    this.state = state;
    for (const listener of this.listeners) {
      listener();
    }
  }
}
