/** An app as the Worker receives it in `env.APPS`, with the URL it was deployed to. */
export interface DeployedApp {
  readonly title: string;
  readonly blurb: string;
  readonly url: string;
  /** The page on `url` its card links to, such as `/demo`. */
  readonly path: string;
}

/** An app's fields, before they're checked. */
interface RawApp {
  title?: unknown;
  blurb?: unknown;
  url?: unknown;
  path?: unknown;
}

function isDeployedApp(value: unknown): value is DeployedApp {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const { title, blurb, url, path }: RawApp = value;
  return typeof title === 'string' && typeof blurb === 'string' && typeof url === 'string' && typeof path === 'string';
}

/** Parses `env.APPS` (JSON written by alchemy.run.ts), throwing if it isn't a list of apps. */
export function parseApps(raw: string): Array<DeployedApp> {
  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value) || !value.every(isDeployedApp)) {
    throw new TypeError('env.APPS is not a list of { title, blurb, url, path }');
  }
  return value;
}

const ESCAPES = new Map([
  ['&', '&amp;'],
  ['<', '&lt;'],
  ['>', '&gt;'],
  ['"', '&quot;'],
  ["'", '&#39;'],
]);

function escapeHtml(text: string): string {
  return text.replaceAll(/[&<>"']/g, (char) => ESCAPES.get(char) ?? char);
}

function renderApp({ title, blurb, url, path }: DeployedApp): string {
  const link = url ? `<a href="${escapeHtml(new URL(path, url).href)}">Open the demo</a>` : '<span>Not deployed yet</span>';
  return `<li>
    <h2>${escapeHtml(title)}</h2>
    <p>${escapeHtml(blurb)}</p>
    <nav>${link}</nav>
  </li>`;
}

const REPO_URL = 'https://github.com/patcon/collective-intelligence-playtest-kit';

/** Phosphor's Code icon (regular), as the examples' headers use for their source link. */
const CODE_ICON = `<svg aria-hidden="true" fill="currentColor" height="22" viewBox="0 0 256 256" width="22"><path d="M69.12,94.15,28.5,128l40.62,33.85a8,8,0,1,1-10.24,12.29l-48-40a8,8,0,0,1,0-12.29l48-40a8,8,0,0,1,10.24,12.3Zm176,27.7-48-40a8,8,0,1,0-10.24,12.3L227.5,128l-40.62,33.85a8,8,0,1,0,10.24,12.29l48-40a8,8,0,0,0,0-12.29ZM162.73,32.48a8,8,0,0,0-10.25,4.79l-64,176a8,8,0,0,0,4.79,10.26A8.14,8.14,0,0,0,96,224a8,8,0,0,0,7.52-5.27l64-176A8,8,0,0,0,162.73,32.48Z"/></svg>`;

const STYLES = `
  :root { color-scheme: light dark; --bg: #fafafa; --fg: #1a1a1a; --muted: #5c5c5c; --card: #fff; --line: #e2e2e2; --link: #0051c3; }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #111; --fg: #ededed; --muted: #a3a3a3; --card: #1b1b1b; --line: #2e2e2e; --link: #82b6ff; }
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 16px/1.5 system-ui, sans-serif; }
  main { max-width: 40rem; margin: 0 auto; padding: 3rem 1rem; }
  header { display: flex; align-items: center; gap: 0.75rem; margin: 0 0 0.25rem; }
  h1 { margin: 0; font-size: 1.75rem; }
  .source { display: flex; margin-left: auto; padding: 0.375rem; border-radius: 0.375rem; color: var(--muted); }
  .source:hover { background: var(--line); color: var(--fg); }
  main > p { margin: 0 0 2rem; color: var(--muted); }
  ul { display: grid; gap: 1rem; margin: 0; padding: 0; list-style: none; }
  li { padding: 1.25rem; border: 1px solid var(--line); border-radius: 0.75rem; background: var(--card); }
  h2 { margin: 0 0 0.25rem; font-size: 1.15rem; }
  li p { margin: 0 0 0.75rem; color: var(--muted); }
  nav { display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; }
  a { color: var(--link); font-weight: 600; }
`;

/** The whole landing page: one card per app, linking to its demo page (its `path`), under a title with a link to the repo. */
export function renderPage(apps: ReadonlyArray<DeployedApp>): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Playtest Kit</title>
  <style>${STYLES}</style>
</head>
<body>
  <main>
    <header>
      <h1>Collective Intelligence Playtest Kit</h1>
      <a aria-label="Source on GitHub" class="source" href="${REPO_URL}" title="Source on GitHub">${CODE_ICON}</a>
    </header>
    <p>Experiments in realtime tools for alternative ways of being together.</p>
    <ul>${apps.map(renderApp).join('')}</ul>
  </main>
</body>
</html>`;
}
