import { Button } from '@cloudflare/kumo';
import { GearSixIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { ToolDrawer } from '../demo/components/ToolDrawer.tsx';
import { useToolDrawer } from '../demo/hooks/useToolDrawer.ts';
import type { DemoTool } from '../demo/types.ts';
import { PhoneHeader } from '../PhoneHeader/PhoneHeader.tsx';
import type { PhoneHeaderProps } from '../PhoneHeader/PhoneHeader.tsx';

export interface EmceeLayoutProps extends Omit<PhoneHeaderProps, 'controls'> {
  /** The page under the header, filling what's left of the screen. */
  children: ReactNode;
  /**
   * Tools in a drawer at the bottom, opened by a gear in the header, in place of the demo's controls
   * (`DemoControls`). Without any, the header keeps those, for when the page is in the demo shell.
   */
  tools?: ReadonlyArray<DemoTool>;
}

/**
 * An emcee's phone page: its header (`PhoneHeader`) on top, the page under it, and, given `tools`, a
 * gear opening them in a `ToolDrawer`, whose squeeze toggle has the page stop above it rather than go
 * under it. All in the one page: no frames.
 */
export function EmceeLayout({ children, tools = [], ...header }: EmceeLayoutProps) {
  const drawer = useToolDrawer();
  const gear = tools.length > 0 && (
    <Button aria-label="Tools" aria-expanded={drawer.state === 'open'} icon={GearSixIcon} onClick={drawer.toggle} shape="square" size="sm" title="Tools" variant="ghost" />
  );
  return (
    <div className="relative h-dvh bg-kumo-base text-kumo-default">
      {/* Its bottom edge moves with the drawer's own timing, so what's centred in it glides rather than jumps. */}
      <div
        className="absolute inset-x-0 top-0 flex flex-col transition-[bottom] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ bottom: drawer.room }}
      >
        <PhoneHeader {...header} {...(gear && { controls: gear })} />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
      {tools.length > 0 && <ToolDrawer {...drawer.drawerProps} tools={tools} />}
    </div>
  );
}
