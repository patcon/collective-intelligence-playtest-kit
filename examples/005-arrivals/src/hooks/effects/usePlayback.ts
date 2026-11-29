import { useEffect, useRef, useState } from 'react';
import { climbAt, finaleEnd } from '../../participant/finale.ts';
import type { Climb, Playback } from '../../participant/finale.ts';
import type { ToParticipant } from '../../room/protocol.ts';

/**
 * What this phone shows. Each time the room's `finales` goes up, the count climbs from the last one
 * this phone showed on Arriving (0 if it was already past it, as after Back onto a full room) to the
 * threshold, then the finale plays before the activity comes in. The first view only sets the
 * baseline, so a phone that joins, or reconnects, after the room moved on goes straight to the activity.
 */
export function usePlayback(view: ToParticipant | null): Playback {
  const [climb, setClimb] = useState<Climb | null>(null);
  const [now, setNow] = useState(0);
  const seen = useRef<number | null>(null);
  const lastArriving = useRef(0);

  useEffect(() => {
    if (!view) {
      return;
    }
    const previous = seen.current;
    seen.current = view.finales;
    if (previous !== null && view.finales !== previous) {
      setClimb({ from: lastArriving.current, startedAt: performance.now(), to: view.threshold });
    }
    lastArriving.current = view.phase === 'arriving' ? view.count : 0;
  }, [view]);

  // Every frame while counting up, then once more when the finale ends.
  useEffect(() => {
    if (!climb) {
      return;
    }
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const t = performance.now();
      setNow(t);
      const { stage } = climbAt(climb, t);
      if (stage === 'climb') {
        frame = requestAnimationFrame(tick);
      } else if (stage === 'finale') {
        timer = setTimeout(tick, finaleEnd(climb) - t);
      }
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [climb]);

  if (!view || view.phase === 'arriving') {
    return { count: view?.count ?? 0, stage: 'arriving' };
  }
  if (!climb) {
    return { count: view.count, stage: 'activity' };
  }
  const at = climbAt(climb, now);
  return { count: at.stage === 'climb' ? at.count : Math.max(view.count, at.count), stage: at.stage };
}
