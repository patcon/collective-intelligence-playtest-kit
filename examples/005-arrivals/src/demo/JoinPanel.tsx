import { Surface } from '@cloudflare/kumo';
import { JoinQrCode } from '@playtest-kit/ui';

/** Where phones join: a QR code for `/participate` on this same origin. */
export function JoinPanel() {
  return (
    <Surface className="flex flex-col gap-3 rounded-lg p-5">
      <h2 className="text-lg font-semibold">Participant interface</h2>
      <JoinQrCode panel url={`${window.location.origin}/participate`} />
    </Surface>
  );
}
