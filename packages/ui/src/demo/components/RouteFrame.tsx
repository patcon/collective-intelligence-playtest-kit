import type { Ref } from 'react';
import { DEMO_FRAME_ATTRIBUTE } from '../../demoFrame/demoFrame.ts';
import { cn } from '../lib/cn.ts';
import type { RouteSrc } from '../types.ts';

interface RouteFrameProps {
  src: RouteSrc;
  title: string;
  className?: string;
  ref?: Ref<HTMLIFrameElement>;
  /** Marks the frame so the page in it shows the demo's controls (see `DemoControls`). */
  demoControls?: boolean;
}

/** A page of the app in an iframe, filling its box with no border, as if it were the whole screen. */
export function RouteFrame({ src, title, className, ref, demoControls = false }: RouteFrameProps) {
  const marker = demoControls ? { [DEMO_FRAME_ATTRIBUTE]: '' } : {};
  return <iframe className={cn('block size-full border-0 bg-background', className)} ref={ref} src={src} title={title} {...marker} />;
}
