import { Link } from '@cloudflare/kumo';
import type { ReactNode } from 'react';

/** A link that opens in a new tab, and shows it: Kumo's external-link icon after the text, and a note for screen readers. */
export function NewTabLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link className={className} href={href} rel="noreferrer" target="_blank">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
      <Link.ExternalIcon aria-hidden className="ml-1 inline size-[0.9em] align-[-0.1em]" />
    </Link>
  );
}
