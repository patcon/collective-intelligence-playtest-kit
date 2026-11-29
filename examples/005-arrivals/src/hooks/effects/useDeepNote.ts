import { unlockedAudio } from '@playtest-kit/common';
import { useEffect, useRef } from 'react';
import { noteCue } from '../../participant/arrivalSound.ts';
import { DeepNote } from '../../participant/deepNote.ts';
import type { Stage } from '../../participant/finale.ts';

/**
 * Plays the deep note on the AudioContext the start tap unlocked: following `fill` while people
 * arrive and as the count climbs, and the finale each time the phone plays it. The finale is left to ring out
 * into the activity, which starts before its fade ends; any other change of stage silences it.
 * With `soundBeforeJoin`, it follows from a quiet opening rather than from silence. Silent where no
 * tap has unlocked audio.
 */
export function useDeepNote(stage: Stage, fill: number, soundBeforeJoin: boolean): void {
  const note = useRef<DeepNote | null>(null);
  const lastStage = useRef<Stage | null>(null);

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
      lastStage.current = null;
    };
  }, []);

  // Declared after the effect above, so on mount it runs once the note exists.
  useEffect(() => {
    const current = note.current;
    if (!current) {
      return;
    }
    const previous = lastStage.current;
    lastStage.current = stage;
    const cue = noteCue(stage, previous);
    if (cue === 'restart') {
      current.restart();
    }
    if (cue === 'follow' || cue === 'restart') {
      current.follow(fill, soundBeforeJoin);
    } else if (cue === 'finale') {
      current.finale();
    } else if (cue === 'silence') {
      current.silence();
    }
  }, [stage, fill, soundBeforeJoin]);
}
