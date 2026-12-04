import { lazy, Suspense } from 'react';
import { PageLoading } from './pages/PageLoading.tsx';

// Each page is its own chunk, so phones on `/participate` or `/emcee`, and `/present`'s screen, don't download the demo shell and vice versa.
const Demo = lazy(() => import('./pages/Demo.tsx').then((m) => ({ default: m.Demo })));
const Landing = lazy(() => import('./pages/Landing.tsx').then((m) => ({ default: m.Landing })));
const Compare = lazy(() => import('./pages/Compare.tsx').then((m) => ({ default: m.Compare })));
const Demo2 = lazy(() => import('./pages/Demo2.tsx').then((m) => ({ default: m.Demo2 })));
const Emcee = lazy(() => import('./pages/Emcee.tsx').then((m) => ({ default: m.Emcee })));
const Participate = lazy(() => import('./pages/Participate.tsx').then((m) => ({ default: m.Participate })));
const Present = lazy(() => import('./pages/Present.tsx').then((m) => ({ default: m.Present })));

/** The page for this path: a phone's, a demo page, or else the landing page. */
function Page() {
  switch (window.location.pathname.replace(/\/$/, '')) {
    case '/participate':
      return <Participate />;
    case '/emcee':
      return <Emcee />;
    case '/present':
      return <Present />;
    case '/emcee2':
      return <Emcee withPreview />;
    case '/demo':
      return <Demo />;
    case '/demo2':
      return <Demo2 />;
    case '/compare':
      return <Compare />;
    default:
      return <Landing />;
  }
}

export default function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Page />
    </Suspense>
  );
}
