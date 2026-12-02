/** A stand-in page for a story's iframe: a coloured screen with its name in the middle. */
export function storyPage(name: string, colour: string): string {
  const html = `<body style="margin:0;display:grid;place-items:center;height:100vh;font:16px system-ui;background:${colour}">${name}</body>`;
  return `data:text/html,${encodeURIComponent(html)}`;
}

/**
 * The stand-in emcee page's story (`Demo/Stand-ins`), at its own address in Storybook's preview, for a
 * demo shell story's phone to load as it would a real page. Relative, so it resolves beside the preview's own page.
 */
export const STAND_IN_EMCEE_SRC = 'iframe.html?id=demo-stand-ins--emcee-page&viewMode=story';
