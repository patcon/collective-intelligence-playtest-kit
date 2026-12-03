import { Loader, Surface } from '@cloudflare/kumo';
import { ExampleHeader } from '@playtest-kit/ui';
import { Suspense } from 'react';
import { loadCount } from './counter/countApi.ts';
import { SharedCounter } from './counter/SharedCounter.tsx';

/** Started as the module loads, so the request is in flight before React's first render. */
const initialCount = loadCount();

export default function App() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-4">
      <ExampleHeader example="000-template" title="000-template" />
      <Surface className="flex w-full flex-col gap-4 rounded-lg p-6">
        <Suspense fallback={<Loader />}>
          <SharedCounter initial={initialCount} />
        </Suspense>
      </Surface>
    </main>
  );
}
