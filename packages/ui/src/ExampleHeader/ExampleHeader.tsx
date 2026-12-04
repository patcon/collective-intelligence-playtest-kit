import { GithubLogoIcon, HouseIcon, ShareNetworkIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { ShareQrButton } from '../ShareQrButton/ShareQrButton.tsx';

/** The repo's examples folder on GitHub; an example's source is its subfolder. */
const EXAMPLES_URL = 'https://github.com/patcon/collective-intelligence-playtest-kit/tree/main/examples';

/** The landing page's URL, set at build time (`VITE_LANDING_URL`), or undefined where it isn't (as in local dev). */
function landingUrl(): string | undefined {
  const url: unknown = import.meta.env.VITE_LANDING_URL;
  return typeof url === 'string' && url !== '' ? url : undefined;
}

export interface ExampleHeaderProps {
  title: string;
  /** The example's folder under `examples/`, such as `001-valence-remote`, for the link to its source. */
  example: string;
  /** Beside the title, such as a `RoomStatusBadge`. */
  badge?: ReactNode;
  /** A line or two under the title. */
  children?: ReactNode;
  /** Where the home icon goes. Defaults to the landing page (`VITE_LANDING_URL`); without one there's no home icon. */
  backHref?: string;
  /** A page to share, such as the example's `/demo`: a share icon after the GitHub link opens a QR code for it. */
  shareUrl?: string;
}

const ICON_LINK = 'flex size-8 shrink-0 items-center justify-center rounded-md text-kumo-subtle hover:bg-kumo-tint hover:text-kumo-default';

/**
 * An example's page header: its title (and a badge), and right after them a link home to the landing
 * page (if there is one), a link to its source on GitHub, and a QR code to share it, if given a
 * `shareUrl`. Nothing's pushed to the far right, so it sits well in a dialog, beside its close button.
 */
export function ExampleHeader({ title, example, badge, children, backHref = landingUrl(), shareUrl }: ExampleHeaderProps) {
  return (
    <header className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold">{title}</h1>
        {badge}
        {backHref && (
          <a aria-label="All examples" className={ICON_LINK} href={backHref} title="All examples">
            <HouseIcon size={20} />
          </a>
        )}
        <a
          aria-label="Source on GitHub (opens in a new tab)"
          className={ICON_LINK}
          href={`${EXAMPLES_URL}/${example}`}
          rel="noreferrer"
          target="_blank"
          title="Source on GitHub"
        >
          <GithubLogoIcon size={20} />
        </a>
        {shareUrl && (
          <ShareQrButton
            title={`Share ${title}`}
            trigger={(props) => (
              <button {...props} aria-label="Share with a QR code" className={ICON_LINK} title="Share with a QR code" type="button">
                <ShareNetworkIcon size={20} />
              </button>
            )}
            url={shareUrl}
          />
        )}
      </div>
      {children && <div className="max-w-2xl text-sm text-kumo-subtle">{children}</div>}
    </header>
  );
}
