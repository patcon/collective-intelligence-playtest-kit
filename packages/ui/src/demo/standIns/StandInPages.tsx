import { Button } from '@cloudflare/kumo';
import { ArrowCounterClockwiseIcon, EyeClosedIcon, EyeIcon, HandTapIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { ColorModeToggle } from '../../ColorModeToggle/ColorModeToggle.tsx';
import { EmceeLayout } from '../../EmceeLayout/EmceeLayout.tsx';
import { PhoneHeader } from '../../PhoneHeader/PhoneHeader.tsx';
import { PreviewSheet } from '../components/PreviewSheet.tsx';

/** A participant's view, as an app's would look: its header, a count and a Tap, disabled while lurking. */
export function StandInParticipantView({ readOnly, inPreview = false }: { readOnly: boolean; inPreview?: boolean }) {
  const [count, setCount] = useState(0);
  return (
    <div className="flex h-full flex-col bg-kumo-base text-kumo-default">
      <PhoneHeader {...(inPreview && { controls: null, shareUrl: 'https://example.com/participate' })} readOnly={readOnly} status="open" />
      <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
        <p className="text-6xl font-semibold tabular-nums">{count}</p>
        <Button className="h-16 w-48 text-lg" disabled={readOnly} icon={HandTapIcon} onClick={() => setCount((n) => n + 1)} variant="primary">
          Tap
        </Button>
      </div>
    </div>
  );
}

/** The emcee header's Preview: the participant's view, lurking until the sheet's eye says otherwise. */
function StandInPreview() {
  const [seen, setSeen] = useState(false);
  return (
    <PreviewSheet
      onSeenChange={setSeen}
      seen={seen}
      trigger={(props) => (
        <Button {...props} icon={seen ? EyeIcon : EyeClosedIcon} size="sm" variant="secondary">
          Preview
        </Button>
      )}
    >
      <StandInParticipantView inPreview readOnly={!seen} />
    </PreviewSheet>
  );
}

/**
 * An emcee's page, as an app's would be put together from the kit (`EmceeLayout`, `PreviewSheet`,
 * `ColorModeToggle`), over a stand-in tally. In the demo shell's frame, its header shows the demo's
 * `?` and gear, which open the shell's info and tools.
 */
export function StandInEmceePage() {
  return (
    <EmceeLayout
      actions={
        <>
          <StandInPreview />
          <ColorModeToggle />
        </>
      }
      status="open"
      title="Emcee"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between">
          <p className="text-sm text-kumo-subtle">3 here</p>
          <p className="text-2xl font-semibold tabular-nums">12 taps</p>
        </div>
        <ul className="flex min-h-0 flex-1 flex-col gap-1 font-mono text-sm">
          <li>8eb0ed · 6</li>
          <li>596012 · 4</li>
          <li>bf0445 · 2</li>
        </ul>
        <Button className="self-start" icon={ArrowCounterClockwiseIcon} variant="secondary">
          Reset
        </Button>
      </div>
    </EmceeLayout>
  );
}
