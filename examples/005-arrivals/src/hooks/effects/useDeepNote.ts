import { unlockedAudio } from '@playtest-kit/common';
import { useEffect, useRef } from 'react';
import { DeepNote } from '../../participant/deepNote.ts';
import type { Phase } from '../../room/protocol.ts';

/**
 * Plays the deep note on the AudioContext the start tap unlocked: following `fill` while people
 * arrive, the finale on moving on to `arrived` from there, and silence otherwise (so stepping back
 * from the activity doesn't play the finale again). Silent where no tap has unlocked audio.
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
    } else if (phase === 'arrived' && previous === 'arriving') {
      current.finale();
    } else if (phase !== previous) {
      current.silence();
    }
  }, [phase, fill]);
}
