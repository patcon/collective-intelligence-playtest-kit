import { DemoShellDesktop } from './DemoShellDesktop.tsx';
import { DemoShellMobileTabs } from './DemoShellMobileTabs.tsx';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import type { DemoShellProps } from '../types.ts';

/**
 * A demo's `/demo` page, around the app's own pages rather than inside them: on a phone it looks
 * like the emcee's page, with a participant's page in a drawer and tools a tab away; on desktop, a
 * phone that switches between the two, beside the title and the tools. The pages run in iframes, so
 * each is a client of its own, as it would be on its own device.
 */
export function DemoShell(props: DemoShellProps) {
  const wide = useMediaQuery('(min-width: 768px)');
  return wide ? <DemoShellDesktop {...props} /> : <DemoShellMobileTabs {...props} />;
}
