import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { demoLayoutsFrom } from '../lib/demoLayouts.ts';
import type { DemoShellProps } from '../types.ts';
import { DemoShellDesktop } from './DemoShellDesktop.tsx';
import { DemoShellMobileTabs } from './DemoShellMobileTabs.tsx';
import { DemoShellMobileToolDrawer } from './DemoShellMobileToolDrawer.tsx';

/**
 * A demo's `/demo` page, around the app's own pages rather than inside them. The pages run in
 * iframes, so each is a client of its own, as it would be on its own device. On desktop
 * (`DemoShell.Desktop`), the devices beside the title and the tools, as `desktopLayout` shows them. On
 * a phone, as `mobileLayout` has it: `tool-drawer` (`DemoShell.MobileToolDrawer`, the default) is
 * the emcee's page alone, its header opening the tools in a drawer; `tabs` (`DemoShell.MobileTabs`)
 * looks like the emcee's page, with a participant's page in a drawer and tools a tab away.
 * A layout not given is the one the page's query string asks for, if any (see `demoLayoutsFrom`).
 */
export function DemoShell(props: DemoShellProps) {
  const wide = useMediaQuery('(min-width: 768px)');
  const asked = demoLayoutsFrom(window.location.search);
  if (wide) {
    return <DemoShellDesktop {...props} desktopLayout={props.desktopLayout ?? asked.desktop} />;
  }
  if (props.mobileLayout === 'tabs') {
    return <DemoShellMobileTabs {...props} />;
  }
  // Asked for in the address: only if there's a participant's page for its drawer.
  if (props.mobileLayout === undefined && asked.mobile === 'tabs' && props.participant !== undefined) {
    return <DemoShellMobileTabs {...props} participant={props.participant} />;
  }
  return <DemoShellMobileToolDrawer {...props} />;
}

DemoShell.Desktop = DemoShellDesktop;
DemoShell.MobileTabs = DemoShellMobileTabs;
DemoShell.MobileToolDrawer = DemoShellMobileToolDrawer;
