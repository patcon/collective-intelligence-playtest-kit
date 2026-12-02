import { useState, useSyncExternalStore } from 'react';
import { useDisposeOnUnmount } from '../hooks/effects/useDisposeOnUnmount.ts';
import { connectToRoom } from './connectToRoom.ts';
import { SimulatedCrowd } from './SimulatedCrowd.ts';
import type { CrowdState } from './SimulatedCrowd.ts';

export interface Simulation extends CrowdState {
  start: (size: number) => void;
  stop: () => void;
}

/** Simulated participants in `room`, for as long as the calling component is mounted. */
export function useSimulation(room: string): Simulation {
  const [crowd] = useState(() => new SimulatedCrowd(connectToRoom(room)));
  useDisposeOnUnmount(crowd);
  const state = useSyncExternalStore(crowd.subscribe, crowd.getState);
  return { ...state, start: (size) => crowd.start(size), stop: () => crowd.stop() };
}
