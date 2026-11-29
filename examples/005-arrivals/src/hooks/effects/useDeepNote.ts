import { unlockedAudio } from '@playtest-kit/common';
import { useEffect, useRef } from 'react';
import { DeepNote } from '../../participant/deepNote.ts';
import type { Phase } from '../../room/protocol.ts';

/**
 * Plays the deep note on the AudioContext the start tap unlocked: following `fill` while people
 * arrive, and the finale each time the room reaches `arrived`. The finale is left to ring out
 * into the activity, which starts before its fade ends; any other change of phase silences it.
 * Silent where no tap has unlocked audio.
 */
export function useDeepNote(phase: Phase, fill: number): void {
  const note = useRef<DeepNote | null>(null);
  const lastPhase = useRef<Phase | null>(null);

  useEffect(() => {
    const ctx = unlockedAudio();
    if (!ctx) {
      return;
    }
    const created = new DeepNote(ctx);
    note.current = created;
    return () => {
      created.dispose();
      note.current = null;
      lastPhase.current = null;
    };
  }, []);

  // Declared after the effect above, so on mount it runs once the note exists.
  useEffect(() => {
    const current = note.current;
    if (!current) {
      return;
    }
    const previous = lastPhase.current;
    lastPhase.current = phase;
    if (phase === 'arriving') {
      current.follow(fill);
    } else if (phase === 'arrived' && previous !== 'arrived') {
      current.finale();
    } else if (phase !== previous && !(phase === 'activity' && previous === 'arrived')) {
      current.silence();
    }
  }, [phase, fill]);
}
