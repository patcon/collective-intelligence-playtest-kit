/** A stand-in page for a story's iframe: a coloured screen with its name in the middle. */
export function storyPage(name: string, colour: string): string {
  const html = `<body style="margin:0;display:grid;place-items:center;height:100vh;font:16px system-ui;background:${colour}">${name}</body>`;
  return `data:text/html,${encodeURIComponent(html)}`;
}
