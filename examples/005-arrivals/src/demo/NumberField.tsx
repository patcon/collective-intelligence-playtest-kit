import { Input } from '@cloudflare/kumo';
import { useState } from 'react';

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  /** Called with each whole number in range typed; anything else waits until it is one. */
  onChange: (value: number) => void;
  description?: string;
}

/** A whole-number input that lets you clear it while typing, and shows `value` again once you leave it. */
export function NumberField({ label, value, min, max, onChange, description }: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const parsed = draft === null ? value : Number(draft);
  const valid = Number.isInteger(parsed) && parsed >= min && parsed <= max;

  return (
    <Input
      description={description}
      error={valid ? undefined : `A whole number from ${min} to ${max}`}
      inputMode="numeric"
      label={label}
      max={max}
      min={min}
      onBlur={() => setDraft(null)}
      onChange={(event) => {
        const text = event.target.value;
        setDraft(text);
        const next = Number(text);
        if (text !== '' && Number.isInteger(next) && next >= min && next <= max) {
          onChange(next);
        }
      }}
      type="number"
      value={draft ?? String(value)}
    />
  );
}
