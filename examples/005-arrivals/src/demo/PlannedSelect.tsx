import { Select } from '@cloudflare/kumo';

interface PlannedSelectProps {
  label: string;
  /** What phones do today: the only option that can be picked. */
  current: string;
  /** Options still to come, listed but disabled. */
  planned: ReadonlyArray<string>;
}

/**
 * A Configuration setting that isn't built yet: it shows what phones do today, and lists what's still to
 * come (see TODO.md), disabled. Picking the one option there is changes nothing, so it sends nothing.
 */
export function PlannedSelect({ label, current, planned }: PlannedSelectProps) {
  return (
    <Select className="w-full" label={label} value={current}>
      <Select.Option value={current}>{current}</Select.Option>
      {planned.map((option) => (
        <Select.Option disabled key={option} value={option}>
          {option}
        </Select.Option>
      ))}
    </Select>
  );
}
