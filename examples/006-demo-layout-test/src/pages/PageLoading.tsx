/**
 * The spinner `index.html` shows before React starts (styled there, over the whole page), so a page
 * still waiting on the room looks the same as one still loading, and nothing jumps between them.
 */
export function PageLoading() {
  return <div aria-label="Loading" className="page-loading" role="status" />;
}
