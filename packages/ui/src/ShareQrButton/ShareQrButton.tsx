import { Button, Dialog } from '@cloudflare/kumo';
import { QrCodeIcon } from '@phosphor-icons/react';
import { JoinQrCode } from '../JoinQrCode/JoinQrCode.tsx';

export interface ShareQrButtonProps {
  /** The page to open. Defaults to this one, as it is when the dialog opens. */
  url?: string;
  /** Over the QR code, saying what it's for. */
  title?: string;
}

/**
 * An icon button opening a QR code for a page, so someone else can join from their phone, or you can
 * carry on from another device. For the corner of a page meant to be used on a phone.
 */
export function ShareQrButton({ url, title = 'Open this page on another device' }: ShareQrButtonProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={(props) => <Button {...props} aria-label="Show QR code" icon={QrCodeIcon} shape="square" variant="ghost" />} />
      <Dialog className="flex flex-col items-center gap-4 p-6" size="sm">
        <Dialog.Title className="text-center text-base font-semibold">{title}</Dialog.Title>
        <JoinQrCode url={url ?? window.location.href} />
        <Dialog.Close render={(props) => <Button {...props} variant="secondary">Done</Button>} />
      </Dialog>
    </Dialog.Root>
  );
}
