import { Empty } from '@cloudflare/kumo';
import { isSimId } from '../room/protocol.ts';
import type { Tally } from '../room/protocol.ts';

/** Everyone's taps, most first: sims marked 🤖, and anyone who's left greyed out. */
export function TallyList({ people }: { people: ReadonlyArray<Tally> }) {
  if (people.length === 0) {
    return <Empty description="Open the participant view to join." title="No one's here yet" />;
  }
  const most = Math.max(1, ...people.map((t) => t.count));
  const sorted = people.toSorted((a, b) => b.count - a.count);
  return (
    <ul className="flex flex-col gap-1">
      {sorted.map((tally) => (
        <li className={`flex items-center gap-2 text-sm ${tally.connected ? '' : 'opacity-40'}`} key={tally.id}>
          <span aria-hidden>{isSimId(tally.id) ? '🤖' : '👤'}</span>
          <span className="w-16 shrink-0 font-mono text-xs text-kumo-subtle">{tally.id.replace(/^sim-/, '').slice(0, 6)}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-kumo-recessed">
            <span className="block h-full rounded-full bg-kumo-brand" style={{ width: `${(tally.count / most) * 100}%` }} />
          </span>
          <span className="w-10 text-right tabular-nums">{tally.count}</span>
        </li>
      ))}
    </ul>
  );
}
