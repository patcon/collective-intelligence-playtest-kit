import type { Ref } from 'react';
import { cn } from '../lib/cn.ts';
import type { RouteSrc } from '../types.ts';

/** A page of the app in an iframe, filling its box with no border, as if it were the whole screen. */
export function RouteFrame({ src, title, className, ref }: { src: RouteSrc; title: string; className?: string; ref?: Ref<HTMLIFrameElement> }) {
  return <iframe className={cn('block size-full border-0 bg-background', className)} ref={ref} src={src} title={title} />;
}
