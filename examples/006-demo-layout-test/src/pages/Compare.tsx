import { LinkButton } from '@cloudflare/kumo';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import { ColorModeToggle, DeviceStageCarousel } from '@playtest-kit/ui';

/**
 * `/compare`: both demo pages as phones, side by side, each at a phone's real size shrunk to fit, so
 * their phone layouts can be tried together. Each is its own page in its own frame, simulator and all.
 */
export function Compare() {
  return (
    <main className="flex h-dvh flex-col gap-3 bg-kumo-base p-4">
      <header className="flex items-center gap-2">
        <LinkButton href="/" icon={ArrowLeftIcon} size="sm" variant="ghost">
          All views
        </LinkButton>
        <h1 className="flex-1 text-base font-semibold">Side by side</h1>
        <ColorModeToggle />
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-4">
        <DeviceStageCarousel className="justify-end" devices={[{ label: 'Demo 1', src: '/demo' }]} />
        <DeviceStageCarousel className="justify-start" devices={[{ label: 'Demo 2', src: '/demo?variant=tool-drawer' }]} />
      </div>
    </main>
  );
}
