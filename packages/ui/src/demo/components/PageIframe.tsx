import { useId } from 'react';
import type { Ref } from 'react';
import { DEMO_IFRAME_ATTRIBUTE } from '../../demoIframe/demoIframe.ts';
import { cn } from '../lib/cn.ts';
import type { PageSrc } from '../types.ts';

interface PageIframeProps {
  src: PageSrc;
  title: string;
  className?: string;
  ref?: Ref<HTMLIFrameElement>;
  /** Marks the iframe so the page in it shows the demo's controls (see `DemoControls`). */
  demoControls?: boolean;
}

/**
 * A page of the app in an iframe, filling its box with no border, as if it were the whole screen.
 * Each is named, so the page in it keeps its own `sessionId` rather than sharing the tab's: a device of its own.
 */
export function PageIframe({ src, title, className, ref, demoControls = false }: PageIframeProps) {
  const name = useId();
  const marker = demoControls ? { [DEMO_IFRAME_ATTRIBUTE]: '' } : {};
  return <iframe className={cn('block size-full border-0 bg-background', className)} name={name} ref={ref} src={src} title={title} {...marker} />;
}
