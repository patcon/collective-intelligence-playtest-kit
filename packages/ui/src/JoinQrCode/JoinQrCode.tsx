import type { ReactNode } from 'react';
import { renderSVG } from 'uqr';
import { NewTabLink } from '../NewTabLink/NewTabLink.tsx';

/**
 * A QR code and link for phones to join from, under any options for it (`children`). It's at most `w-56` wide, with the link
 * under the code, unless `panel`: then it fills its panel and the link comes first, laid out like the panel's other links.
 */
export function JoinQrCode({ url, children, panel = false }: { url: string; children?: ReactNode; panel?: boolean }) {
  const src = `data:image/svg+xml;utf8,${encodeURIComponent(renderSVG(url))}`;
  const link = (
    <NewTabLink className="self-start text-sm break-all" href={url}>
      {url}
    </NewTabLink>
  );

  return (
    <div className={`flex w-full flex-col items-center gap-2 ${panel ? '' : 'max-w-56'}`}>
      {panel && link}
      {children}
      <img alt={`QR code for ${url}`} className="size-48 rounded-md bg-white p-2" src={src} />
      {!panel && link}
    </div>
  );
}
