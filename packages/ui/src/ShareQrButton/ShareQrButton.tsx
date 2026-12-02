import { Button, Dialog } from '@cloudflare/kumo';
import { QrCodeIcon } from '@phosphor-icons/react';
import { renderSVG } from 'uqr';
import { NewTabLink } from '../NewTabLink/NewTabLink.tsx';

export interface ShareQrButtonProps {
  /**
   * The page to open. Defaults to this one, as it is when the dialog opens, less any hash: that's
   * this page's own state (a preview's `#observe`), not something to hand someone else.
   */
  url?: string;
  /** At the top of the screen, saying what the code is for. */
  title?: string;
}

function thisPage(): string {
  const { origin, pathname, search } = window.location;
  return `${origin}${pathname}${search}`;
}

/** Kumo's dialog is a card near the top; this makes it the whole screen instead. */
const FULL_SCREEN =
  'inset-0 top-0 left-0 flex h-dvh max-h-none w-full max-w-none translate-x-0 flex-col items-center gap-4 rounded-none p-6 ring-0 sm:top-0 sm:max-h-none sm:w-full';

/**
 * An icon button opening a QR code for a page, over the whole screen and as large as fits, so someone
 * else can scan it from across a table, or you can carry on from another device. For the corner of a
 * page meant to be used on a phone.
 */
export function ShareQrButton({ url, title = 'Share this page' }: ShareQrButtonProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={(props) => <Button {...props} aria-label="Show QR code" icon={QrCodeIcon} shape="square" variant="ghost" />} />
      <Dialog className={FULL_SCREEN} size="sm">
        <ShareQrContent title={title} url={url ?? thisPage()} />
      </Dialog>
    </Dialog.Root>
  );
}

function ShareQrContent({ url, title }: { url: string; title: string }) {
  const src = `data:image/svg+xml;utf8,${encodeURIComponent(renderSVG(url))}`;
  return (
    <>
      <Dialog.Title className="text-center text-xl font-semibold">{title}</Dialog.Title>
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        <img alt={`QR code for ${url}`} className="aspect-square max-h-full w-full max-w-lg rounded-lg bg-white object-contain p-3" src={src} />
      </div>
      <NewTabLink className="max-w-full text-center text-sm break-all" href={url}>
        {url}
      </NewTabLink>
      <Dialog.Close render={(props) => <Button {...props} className="w-full max-w-xs justify-center" variant="secondary">Done</Button>} />
    </>
  );
}
