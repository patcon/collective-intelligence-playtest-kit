import type { ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { PHONE_BEZEL, PHONE_SIZE } from '../lib/deviceSizes.ts';
import type { PageSrc } from '../types.ts';
import { AddressLink } from '../components/AddressLink.tsx';

export interface PhoneBodyProps {
  /** Names the phone for screen readers. */
  label: string;
  /** The page's address, in the address bar, which opens it in a new tab. */
  address: PageSrc;
  /** Can recolour the bezel, such as `bg-sky-900`. */
  className?: string;
  /** What's on the screen, under the address bar: a page in a `PageIframe`, or the view itself. It scrolls if taller. */
  children: ReactNode;
}

/**
 * A phone at a real phone's size (`PHONE_SIZE`, bezel included): a dark bezel round a rounded screen,
 * with a browser's address bar along its top. To show it smaller, shrink the picture of it with
 * `ScaledToFit`, as `DevicePhone` does, so what's on its screen still lays out as on a phone.
 */
export function PhoneBody({ label, address, className, children }: PhoneBodyProps) {
  return (
    <figure
      aria-label={label}
      className={cn('shrink-0 rounded-[3.5rem] bg-neutral-900 shadow-xl ring-1 ring-black/20', className)}
      style={{ ...PHONE_SIZE, padding: PHONE_BEZEL }}
    >
      <div className="flex size-full flex-col overflow-hidden rounded-[2.75rem] bg-background">
        {/* Like a real browser's, the address bar takes height from the page. */}
        <div className="flex h-16 shrink-0 items-end border-b border-border bg-muted px-6 pb-2">
          <AddressLink className="h-9 w-full rounded-full bg-background px-4 text-sm" src={address} />
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </figure>
  );
}
