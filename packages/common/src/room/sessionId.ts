const inMemory = new Map<string, string>();

/**
 * The name of this browsing context, such as an iframe's `name`: kept across its reloads, and
 * different per frame. Same-origin frames share the tab's `sessionStorage`, so this tells them apart.
 */
function contextName(): string {
  return typeof window === 'undefined' ? '' : window.name;
}

function storedId(key: string): string {
  const existing = sessionStorage.getItem(key);
  if (existing) {
    return existing;
  }
  const id = crypto.randomUUID();
  sessionStorage.setItem(key, id);
  return id;
}

/**
 * An id for this tab, kept in `sessionStorage` under `key`: the same after a reload, different in
 * another tab. In a named frame (as the demo shell names each device's), the id is the frame's own,
 * since frames share the tab's storage. Where storage is missing or blocked, an id that lasts as
 * long as the page.
 */
export function sessionId(key: string): string {
  const name = contextName();
  const scoped = name ? `${name}:${key}` : key;
  try {
    return storedId(scoped);
  } catch {
    const id = inMemory.get(scoped) ?? crypto.randomUUID();
    inMemory.set(scoped, id);
    return id;
  }
}
