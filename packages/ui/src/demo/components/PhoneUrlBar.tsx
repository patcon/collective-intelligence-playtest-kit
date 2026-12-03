import { ArrowSquareOutIcon } from '@phosphor-icons/react';
import type { RouteSrc } from '../types.ts';

/**
 * A phone browser's address bar, under the screen's rounded top: the page's address without its
 * scheme, opening the page itself in a new tab. Like a real browser's, it takes height from the page.
 */
export function PhoneUrlBar({ src }: { src: RouteSrc }) {
  const url = new URL(src, window.location.href).href;
  return (
    <div className="flex h-16 shrink-0 items-end border-b border-border bg-muted px-6 pb-2">
      <a
        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-background px-4 text-sm text-muted-foreground hover:text-foreground"
        href={url}
        rel="noreferrer"
        target="_blank"
        title="Open in a new tab"
      >
        <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
        <ArrowSquareOutIcon aria-hidden className="size-4 shrink-0" />
      </a>
    </div>
  );
}
