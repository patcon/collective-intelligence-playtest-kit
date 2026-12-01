import { Button, Label } from '@cloudflare/kumo';
import type { Calibration } from '../../ValenceRemote/lib/baselines.ts';

/** What each button asks every phone to do, Hi first. */
const BUTTONS: Array<{ set: Calibration; label: string }> = [
  { label: 'Set Hi', set: 'high' },
  { label: 'Set Lo', set: 'low' },
  { label: 'Unset', set: 'reset' },
];

/** Kept short: two lines at most. */
export const BASELINE_EXPLANATION = (
  <span className="block whitespace-pre-line">{'Each phone’s own +1 (Hi) and −1 (Lo),\nfrom how it’s held when set.'}</span>
);

const LABEL_ID = 'calibrate-baselines';

/** The emcee's buttons for calibrating every phone in the room at once. */
export function CalibrateBaselines({ onCalibrate }: { onCalibrate: (set: Calibration) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span id={LABEL_ID}>
        <Label tooltip={BASELINE_EXPLANATION}>Calibrate baselines</Label>
      </span>
      <div aria-labelledby={LABEL_ID} className="flex gap-2" role="group">
        {BUTTONS.map(({ label, set }) => (
          <Button className="flex-1" key={set} onClick={() => onCalibrate(set)} variant="secondary">
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
