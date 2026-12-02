import { DesktopDemo } from './components/DesktopDemo.tsx';
import { MobileToolDrawerDemo } from './components/MobileToolDrawerDemo.tsx';
import { useMediaQuery } from './hooks/useMediaQuery.ts';
import type { DemoShellProps } from './types.ts';

/**
 * A variant of `DemoShell`: on a phone, no tabs over the emcee's page, and the tools in a drawer at the
 * bottom instead; the emcee's page brings its own participant preview (see `PreviewSheet`). On desktop,
 * the same as `DemoShell`.
 */
export function ToolDrawerDemoShell(props: DemoShellProps) {
  const wide = useMediaQuery('(min-width: 768px)');
  return wide ? <DesktopDemo {...props} /> : <MobileToolDrawerDemo {...props} />;
}
