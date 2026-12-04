import { ArrowSquareOutIcon } from '@phosphor-icons/react';
import { cn } from '../lib/cn.ts';
import type { RouteSrc } from '../types.ts';

/** A page's address without its scheme, opening the page in a new tab: a device's address bar, or its caption. */
export function AddressLink({ src, className }: { src: RouteSrc; className?: string }) {
  const url = new URL(src, window.location.href).href;
  return (
    <a
      className={cn('flex items-center justify-center gap-1.5 text-muted-foreground hover:text-foreground', className)}
      href={url}
      rel="noreferrer"
      target="_blank"
      title="Open in a new tab"
    >
      <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
      <ArrowSquareOutIcon aria-hidden className="size-[1.15em] shrink-0" />
    </a>
  );
}
