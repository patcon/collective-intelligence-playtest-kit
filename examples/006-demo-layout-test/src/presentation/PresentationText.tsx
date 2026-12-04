import { ACTIVITY } from '../activity.ts';

/** The activity's name, as large as the screen allows, so anyone walking in knows where they are. */
export function PresentationText() {
  return (
    <div className="flex size-full items-center justify-center p-[5vw]">
      <h1 className="text-center text-[clamp(2rem,12vw,12rem)] leading-none font-semibold tracking-tight text-balance">{ACTIVITY.name}</h1>
    </div>
  );
}
