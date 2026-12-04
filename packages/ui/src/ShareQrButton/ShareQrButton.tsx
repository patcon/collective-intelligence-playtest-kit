import { Button, Dialog, LinkButton, Tabs } from '@cloudflare/kumo';
import { ArrowSquareOutIcon, QrCodeIcon } from '@phosphor-icons/react';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';
import { renderSVG } from 'uqr';
import { CopyButton } from '../CopyButton/CopyButton.tsx';
import { QrCodeButton } from '../QrCodeButton/QrCodeButton.tsx';

/** A page to share, and what its tab says. */
export interface SharePage {
  label: string;
  url: string;
}

export interface ShareQrButtonProps {
  /**
   * The page to open. Defaults to this one, as it is when the dialog opens, less any hash: that's
   * this page's own state (a preview's `#observe`), not something to hand someone else.
   */
  url?: string;
  /**
   * Several pages to choose between, a tab for each, starting on the first: such as an emcee's, a
   * participant's and the room's shared screen. Given these, `url` is ignored.
   */
  pages?: ReadonlyArray<SharePage>;
  /** At the top of the screen, saying what the code is for. */
  title?: string;
  /** The button that opens it, as Base UI's `render`. Defaults to the QR code icon button (`QrCodeButton`). */
  trigger?: ComponentProps<typeof Dialog.Trigger>['render'];
}

function thisPage(): string {
  const { origin, pathname, search } = window.location;
  return `${origin}${pathname}${search}`;
}

/**
 * Kumo's dialog is a card near the top; this makes it the whole screen instead. Kumo sets it no
 * stacking layer, so it's lifted above drawers and sheets (`z-50`), such as an emcee's preview it may open from.
 */
const FULL_SCREEN =
  'z-60 inset-0 top-0 left-0 flex h-dvh max-h-none w-full max-w-none translate-x-0 flex-col items-center gap-6 rounded-none bg-kumo-base px-6 pt-10 pb-[max(1.5rem,env(safe-area-inset-bottom))] ring-0 sm:top-0 sm:max-h-none sm:w-full';

/**
 * An icon button opening a QR code for a page, over the whole screen and as large as fits, so someone
 * else can scan it from across a table, or you can carry on from another device. For the corner of a
 * page meant to be used on a phone.
 */
export function ShareQrButton({ url, pages = [], title = 'Share this page', trigger = (props) => <QrCodeButton {...props} /> }: ShareQrButtonProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={trigger} />
      <Dialog className={FULL_SCREEN} size="sm">
        {pages.length > 1 ? <ShareQrPages pages={pages} title={title} /> : <ShareQrContent title={title} url={pages[0]?.url ?? url ?? thisPage()} />}
      </Dialog>
    </Dialog.Root>
  );
}

/** The code for whichever of `pages` is chosen in the tabs above it. */
function ShareQrPages({ pages, title }: { pages: ReadonlyArray<SharePage>; title: string }) {
  const [url, setUrl] = useState(pages[0]?.url ?? '');
  const tabs = <Tabs onValueChange={setUrl} tabs={pages.map((page) => ({ label: page.label, value: page.url }))} value={url} variant="segmented" />;
  return <ShareQrContent tabs={tabs} title={title} url={url} />;
}

function ShareQrContent({ url, title, tabs }: { url: string; title: string; tabs?: ReactNode }) {
  const src = `data:image/svg+xml;utf8,${encodeURIComponent(renderSVG(url))}`;
  return (
    <>
      <header className="flex flex-col items-center gap-2 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-kumo-recessed text-kumo-default">
          <QrCodeIcon size={24} />
        </span>
        <Dialog.Title className="text-2xl font-semibold text-kumo-default">{title}</Dialog.Title>
        <Dialog.Description className="text-sm text-kumo-subtle">Scan with another phone’s camera to open it there.</Dialog.Description>
      </header>
      {tabs}
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        <img
          alt={`QR code for ${url}`}
          className="aspect-square max-h-full w-full max-w-md rounded-2xl bg-white object-contain p-4 shadow-lg ring-1 ring-kumo-line"
          src={src}
        />
      </div>
      <ShareLink url={url} />
      <Dialog.Close render={(props) => <Button {...props} className="w-full max-w-xs justify-center" size="lg" variant="primary">Done</Button>} />
    </>
  );
}

/**
 * The address, without its scheme, in a pill as wide as the code, with buttons to copy it and to
 * open it in a new tab. A long one is cut short with an ellipsis, and shown whole on hover.
 */
function ShareLink({ url }: { url: string }) {
  return (
    <div className="flex w-full max-w-md items-center gap-1 rounded-full bg-kumo-recessed py-1 pr-1 pl-4">
      <span className="min-w-0 flex-1 truncate font-mono text-xs text-kumo-subtle" title={url}>
        {url.replace(/^https?:\/\//, '')}
      </span>
      <CopyButton iconOnly label="Copy link" text={url} />
      <LinkButton aria-label="Open in a new tab" external href={url} icon={ArrowSquareOutIcon} shape="square" size="sm" title="Open in a new tab" variant="ghost" />
    </div>
  );
}
