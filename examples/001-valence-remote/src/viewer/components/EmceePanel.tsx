import { Select, Surface } from '@cloudflare/kumo';
import {
  AXIS_LABEL_PRESET_IDS,
  AXIS_LABEL_PRESETS,
  axisLabelsPresetOf,
  axisLabelsToList,
  isAxisLabelsPreset,
} from '../../ValenceRemote/lib/axisLabels.ts';
import type { Calibration } from '../../ValenceRemote/lib/baselines.ts';
import { DETECTION_LABELS } from '../../ValenceRemote/lib/instructions.ts';
import { isDetection } from '../../ValenceRemote/lib/valence.ts';
import type { RemoteSettingsControl } from '../hooks/useRemoteSettings.ts';
import { CalibrateBaselines } from './CalibrateBaselines.tsx';

const NO_LABELS = 'none';

/** Each preset, shown high to low, and none. */
const AXIS_LABEL_ITEMS = {
  [NO_LABELS]: 'None',
  ...Object.fromEntries(
    AXIS_LABEL_PRESET_IDS.map((id) => [id, axisLabelsToList(AXIS_LABEL_PRESETS[id]).toReversed().join(' / ')]),
  ),
};

interface EmceePanelProps extends RemoteSettingsControl {
  onCalibrate: (set: Calibration) => void;
}

/** What the emcee changes live, during the event: how phones read, their baselines, and the words on their bars. */
export function EmceePanel({ settings, setSettings, onCalibrate }: EmceePanelProps) {
  return (
    <Surface className="flex flex-col gap-3 rounded-lg p-4">
      <h2 className="font-semibold">Emcee</h2>
      <Select
        className="w-full"
        items={DETECTION_LABELS}
        label="Detection"
        onValueChange={(detection) => isDetection(detection) && setSettings({ ...settings, detection })}
        value={settings.detection}
      />
      <CalibrateBaselines onCalibrate={onCalibrate} />
      <Select
        className="w-full"
        items={AXIS_LABEL_ITEMS}
        label="Axis labels"
        onValueChange={(id) =>
          setSettings({ ...settings, axisLabels: isAxisLabelsPreset(id) ? AXIS_LABEL_PRESETS[id] : null })
        }
        value={axisLabelsPresetOf(settings.axisLabels) ?? NO_LABELS}
      />
    </Surface>
  );
}
