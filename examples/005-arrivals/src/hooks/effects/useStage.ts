import { useEffect, useRef, useState } from 'react';
import { FINALE_MS } from '../../participant/finale.ts';
import type { Stage } from '../../participant/finale.ts';
import type { ToParticipant } from '../../room/protocol.ts';

/**
 * What this phone shows. Each time the room's `finales` goes up, the finale plays for `FINALE_MS`
 * before the activity comes in. The first view only sets the baseline, so a phone that joins, or
 * reconnects, after the room moved on goes straight to the activity.
 */
export function useStage(view: ToParticipant | null): Stage {
  const [playing, setPlaying] = useState(false);
  const seen = useRef<number | null>(null);
  const finales = view?.finales ?? null;

  useEffect(() => {
    if (finales === null) {
      return;
    }
    const previous = seen.current;
    seen.current = finales;
    if (previous === null || finales === previous) {
      return;
    }
    setPlaying(true);
    const timer = setTimeout(() => setPlaying(false), FINALE_MS);
    return () => clearTimeout(timer);
  }, [finales]);

  if ((view?.phase ?? 'arriving') === 'arriving') {
    return 'arriving';
  }
  return playing ? 'finale' : 'activity';
}
