import { Surface } from '@cloudflare/kumo';
import { JoinQrCode } from '../JoinQrCode/JoinQrCode.tsx';

export interface JoinParticipatePanelProps {
  /** Where phones join. Defaults to `/participate` on this same origin. */
  url?: string;
  title?: string;
  /** Lay the QR code out to fill the panel, link first (see `JoinQrCode`). */
  panel?: boolean;
}

/** A panel for phones to join from as participants: a heading over a QR code and link. */
export function JoinParticipatePanel({
  url = `${window.location.origin}/participate`,
  title = 'Participant interface',
  panel = false,
}: JoinParticipatePanelProps) {
  return (
    <Surface className="flex flex-col items-center gap-3 rounded-lg p-5">
      <h2 className="self-start text-lg font-semibold">{title}</h2>
      <JoinQrCode panel={panel} url={url} />
    </Surface>
  );
}
