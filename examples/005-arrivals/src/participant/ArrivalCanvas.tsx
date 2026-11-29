import { NUMBERS_FADE_MS } from '../room/arrivalRoom.ts';

interface ArrivalCanvasProps {
  count: number;
  threshold: number;
  /** Everyone's here: the screen goes white and the numbers fade into it, as the finale plays. */
  arrived: boolean;
}

/** How full the room is, from 0 to 1. Full once arrived, even if the emcee moved on early. */
export function fillOf(count: number, threshold: number, arrived: boolean): number {
  return arrived || threshold <= 0 ? 1 : Math.min(count / threshold, 1);
}

/** The whole screen, black to white as people arrive, with the count over the threshold. */
export function ArrivalCanvas({ count, threshold, arrived }: ArrivalCanvasProps) {
  const level = Math.round(fillOf(count, threshold, arrived) * 255);
  const ink = arrived ? '#ffffff' : level >= 128 ? '#000000' : '#ffffff';
  const inkTransition = arrived ? `color ${NUMBERS_FADE_MS}ms ease` : 'color 0.4s';

  return (
    <main
      aria-live="polite"
      className="fixed inset-0 flex flex-col items-center justify-center font-mono"
      style={{ background: `rgb(${level} ${level} ${level})`, color: ink, transition: `background 0.8s ease, ${inkTransition}` }}
    >
      <p className="text-[clamp(3rem,20vw,10rem)] leading-none font-bold tracking-tighter tabular-nums">{count}</p>
      <p className="mt-[0.4em] text-[clamp(1rem,5vw,2.5rem)] opacity-50 tabular-nums">/ {threshold}</p>
    </main>
  );
}
