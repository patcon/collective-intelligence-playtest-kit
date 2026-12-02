import { DesktopDemo } from './components/DesktopDemo.tsx';
import { MobileToolDrawerDemo } from './components/MobileToolDrawerDemo.tsx';
import { useMediaQuery } from './hooks/useMediaQuery.ts';
import type { ToolDrawerDemoShellProps } from './types.ts';

/**
 * A variant of `DemoShell` around the emcee's page only, which brings its own participant preview
 * (see `PreviewSheet`). On a phone, no tabs over it, and the tools in a drawer at the bottom; on
 * desktop, as `DemoShell` but with the phone showing just the emcee's page, with no switch.
 */
export function ToolDrawerDemoShell(props: ToolDrawerDemoShellProps) {
  const wide = useMediaQuery('(min-width: 768px)');
  return wide ? <DesktopDemo {...props} /> : <MobileToolDrawerDemo {...props} />;
}
