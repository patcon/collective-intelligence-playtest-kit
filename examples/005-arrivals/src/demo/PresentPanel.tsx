import { Surface } from '@cloudflare/kumo';
import { NewTabLink } from '@playtest-kit/ui';

/** Where the big screen goes: a link to `/present`, the presentation view, which sees what phones see without being counted. */
export function PresentPanel() {
  const url = `${window.location.origin}/present`;
  return (
    <Surface className="flex flex-col gap-3 rounded-lg p-5">
      <h2 className="text-lg font-semibold">Presentation view</h2>
      <NewTabLink className="text-sm break-all" href={url}>
        {url}
      </NewTabLink>
    </Surface>
  );
}
