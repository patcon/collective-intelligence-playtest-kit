import { Button } from '@cloudflare/kumo';
import { QrCodeIcon } from '@phosphor-icons/react';
import type { ComponentProps } from 'react';

export type QrCodeButtonProps = Omit<ComponentProps<typeof Button>, 'children' | 'icon' | 'shape' | 'variant'>;

/**
 * The QR code icon button every screen has in its top left corner, whatever its code opens: a page
 * to share on a phone's (`ShareQrButton`), or a code to put up on the shared front screen (`FloatingQrCode`).
 */
export function QrCodeButton(props: QrCodeButtonProps) {
  return <Button aria-label="Show QR code" icon={QrCodeIcon} shape="square" variant="ghost" {...props} />;
}

/** Where a phone page's header puts the button, for a screen with no header to hold it. */
export const QR_CODE_BUTTON_CORNER = 'absolute top-0 left-0 flex h-12 items-center px-2';
