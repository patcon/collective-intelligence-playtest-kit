import { Select, Surface, Switch } from '@cloudflare/kumo';
import { levelsFromParam, levelsToParam } from '../../ValenceRemote/lib/levels.ts';
import type { RemoteSettingsControl } from '../hooks/useRemoteSettings.ts';

/** The resolutions on offer, keyed by their URL parameter. */
const LEVEL_ITEMS = {
  '2': '−1 or +1',
  '3': '−1, 0 or +1',
  '5': 'Steps of 0.5',
  '21': 'Steps of 0.1',
  '201': 'Steps of 0.01',
  full: 'Full precision',
};

/** The settings phones run with that are set up before the event, not changed during it (see `EmceePanel`). */
export function ConfigurationPanel({ settings, setSettings }: RemoteSettingsControl) {
  return (
    <Surface className="flex flex-col gap-3 rounded-lg p-4">
      <h2 className="font-semibold">Configuration</h2>
      <Select
        className="w-full"
        items={LEVEL_ITEMS}
        label="Resolution"
        onValueChange={(param) => {
          const levels = levelsFromParam(param);
          if (levels !== undefined) {
            setSettings({ ...settings, levels });
          }
        }}
        value={levelsToParam(settings.levels)}
      />
      <Switch
        checked={settings.tintWhenIdle}
        label="Tint when idle"
        onCheckedChange={(tintWhenIdle) => setSettings({ ...settings, tintWhenIdle })}
      />
      <Switch
        checked={settings.showNumeric}
        label="Show numbers on phones"
        onCheckedChange={(showNumeric) => setSettings({ ...settings, showNumeric })}
      />
      <Switch
        checked={settings.allowSelection}
        label="Allow selection on phones"
        onCheckedChange={(allowSelection) => setSettings({ ...settings, allowSelection })}
      />
    </Surface>
  );
}
