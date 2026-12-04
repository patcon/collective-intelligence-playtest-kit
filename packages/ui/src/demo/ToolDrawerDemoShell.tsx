import { DesktopDemo } from './components/DesktopDemo.tsx';
import { MobileToolDrawerDemo } from './components/MobileToolDrawerDemo.tsx';
import { useMediaQuery } from './hooks/useMediaQuery.ts';
import type { ToolDrawerDemoShellProps } from './types.ts';

/**
 * A variant of `DemoShell` around the emcee's page only, which brings its own participant preview
 * (see `PreviewSheet`). On a phone, nothing over it: the page's own header has the demo's controls
 * (`DemoControls`), its gear opening the tools in a drawer. On desktop, as `DemoShell`; given no
 * `participate`, the phone shows just the emcee's page, with nothing to switch to but the presentation.
 */
export function ToolDrawerDemoShell(props: ToolDrawerDemoShellProps) {
  const wide = useMediaQuery('(min-width: 768px)');
  return wide ? <DesktopDemo {...props} /> : <MobileToolDrawerDemo {...props} />;
}
