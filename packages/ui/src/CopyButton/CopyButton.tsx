import { Button } from '@cloudflare/kumo';
import { CheckIcon, CopyIcon } from '@phosphor-icons/react';
import { useState } from 'react';

const COPIED_MS = 1500;

export interface CopyButtonProps {
  text: string;
  /** What it copies, such as "Copy link": the button's text, or with `iconOnly`, its name for screen readers and on hover. */
  label: string;
  /** Just the icon, square and ghost, for beside the thing it copies. */
  iconOnly?: boolean;
}

/** Copies `text` to the clipboard, showing a tick (and "Copied") for a moment once it has. */
export function CopyButton({ text, label, iconOnly = false }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_MS);
  };

  const icon = copied ? CheckIcon : CopyIcon;
  if (iconOnly) {
    const name = copied ? 'Copied' : label;
    return <Button aria-label={name} icon={icon} onClick={() => void copy()} shape="square" size="sm" title={name} variant="ghost" />;
  }
  return (
    <Button icon={icon} onClick={() => void copy()} size="sm" variant="secondary">
      {copied ? 'Copied' : label}
    </Button>
  );
}
